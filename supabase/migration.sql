-- ============================================================
-- FINTECH APPLICATION — DATABASE MIGRATION
-- Run this SQL in your Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. PROFILES TABLE
-- Linked to auth.users, auto-created on sign-up via trigger
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Allow the trigger to insert profiles
CREATE POLICY "Service can insert profiles"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- 2. ACCOUNTS TABLE
-- Stores user balance; NO direct client write allowed
-- ============================================================
CREATE TABLE IF NOT EXISTS public.accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  balance DECIMAL(18, 2) NOT NULL DEFAULT 1000.00,
  currency TEXT NOT NULL DEFAULT 'BRL',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;

-- Users can only READ their own balance
CREATE POLICY "Users can view their own account"
  ON public.accounts FOR SELECT
  USING (auth.uid() = user_id);

-- NO INSERT/UPDATE/DELETE policies for clients
-- Only the transfer_funds function (running as SECURITY DEFINER) can modify balances

-- 3. TRANSACTIONS TABLE
-- Immutable log of all transfers
-- ============================================================
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES auth.users(id),
  recipient_id UUID NOT NULL REFERENCES auth.users(id),
  amount DECIMAL(18, 2) NOT NULL,
  description TEXT DEFAULT '',
  type TEXT NOT NULL DEFAULT 'transfer',
  status TEXT NOT NULL DEFAULT 'completed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Users can read transactions where they are sender OR recipient
CREATE POLICY "Users can view their own transactions"
  ON public.transactions FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = recipient_id);

-- NO INSERT/UPDATE/DELETE policies for clients
-- Only the transfer_funds function can insert transactions

-- 4. INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_transactions_sender ON public.transactions(sender_id);
CREATE INDEX IF NOT EXISTS idx_transactions_recipient ON public.transactions(recipient_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON public.transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON public.accounts(user_id);

-- 5. AUTO-CREATE PROFILE & ACCOUNT ON SIGN-UP
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.email, '')
  );

  INSERT INTO public.accounts (user_id)
  VALUES (NEW.id);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists to allow re-running
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 6. TRANSFER FUNDS FUNCTION (ATOMIC)
-- This is the ONLY way to move money between accounts.
-- Validates: sender != recipient, amount > 0, sufficient balance
-- ============================================================
CREATE OR REPLACE FUNCTION public.transfer_funds(
  p_sender_id UUID,
  p_recipient_email TEXT,
  p_amount DECIMAL,
  p_description TEXT DEFAULT ''
)
RETURNS JSON AS $$
DECLARE
  v_recipient_id UUID;
  v_sender_balance DECIMAL;
  v_sender_name TEXT;
  v_recipient_name TEXT;
BEGIN
  -- Validate amount
  IF p_amount <= 0 THEN
    RETURN json_build_object('success', false, 'message', 'O valor deve ser maior que zero.');
  END IF;

  -- Look up recipient by email
  SELECT id INTO v_recipient_id
  FROM auth.users
  WHERE email = p_recipient_email;

  IF v_recipient_id IS NULL THEN
    RETURN json_build_object('success', false, 'message', 'Destinatário não encontrado.');
  END IF;

  -- Prevent self-transfer
  IF p_sender_id = v_recipient_id THEN
    RETURN json_build_object('success', false, 'message', 'Você não pode transferir para si mesmo.');
  END IF;

  -- Lock sender row and check balance
  SELECT balance INTO v_sender_balance
  FROM public.accounts
  WHERE user_id = p_sender_id
  FOR UPDATE;

  IF v_sender_balance IS NULL THEN
    RETURN json_build_object('success', false, 'message', 'Conta do remetente não encontrada.');
  END IF;

  IF v_sender_balance < p_amount THEN
    RETURN json_build_object('success', false, 'message', 'Saldo insuficiente.');
  END IF;

  -- Deduct from sender
  UPDATE public.accounts
  SET balance = balance - p_amount, updated_at = now()
  WHERE user_id = p_sender_id;

  -- Credit recipient
  UPDATE public.accounts
  SET balance = balance + p_amount, updated_at = now()
  WHERE user_id = v_recipient_id;

  -- Get names for the transaction record
  SELECT full_name INTO v_sender_name FROM public.profiles WHERE id = p_sender_id;
  SELECT full_name INTO v_recipient_name FROM public.profiles WHERE id = v_recipient_id;

  -- Insert transaction record
  INSERT INTO public.transactions (sender_id, recipient_id, amount, description, type, status)
  VALUES (p_sender_id, v_recipient_id, p_amount, p_description, 'transfer', 'completed');

  RETURN json_build_object(
    'success', true,
    'message', 'Transferência realizada com sucesso!',
    'data', json_build_object(
      'amount', p_amount,
      'recipient_name', v_recipient_name
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
