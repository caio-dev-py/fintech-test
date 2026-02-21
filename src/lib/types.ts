export interface Profile {
    id: string;
    full_name: string;
    email: string;
    avatar_url: string | null;
    created_at: string;
}

export interface Account {
    id: string;
    user_id: string;
    balance: number;
    currency: string;
    created_at: string;
    updated_at: string;
}

export interface Transaction {
    id: string;
    sender_id: string;
    recipient_id: string;
    amount: number;
    description: string | null;
    type: 'transfer';
    status: 'completed' | 'failed';
    created_at: string;
    sender_name?: string;
    recipient_name?: string;
    sender_email?: string;
    recipient_email?: string;
}

export interface TransferFormData {
    recipient_email: string;
    amount: number;
    description: string;
}

export interface ActionResult {
    success: boolean;
    message: string;
    data?: unknown;
}
