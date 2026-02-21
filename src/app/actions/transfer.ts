'use server';

import { createClient } from '@/lib/supabase/server';
import { z } from 'zod/v4';
import type { ActionResult } from '@/lib/types';

const transferSchema = z.object({
    recipient_email: z
        .email('E-mail do destinatário inválido.')
        .max(254, 'E-mail muito longo.'),
    amount: z
        .number()
        .positive('O valor deve ser maior que zero.')
        .max(1000000, 'Valor máximo excedido.'),
    description: z
        .string()
        .max(200, 'Descrição muito longa.')
        .optional()
        .default(''),
});

export async function transferFunds(formData: {
    recipient_email: string;
    amount: number;
    description: string;
}): Promise<ActionResult> {
    try {
        const parsed = transferSchema.safeParse(formData);
        if (!parsed.success) {
            const firstIssue = parsed.error.issues[0];
            return {
                success: false,
                message: firstIssue?.message || 'Dados inválidos.',
            };
        }

        const recipientEmail = parsed.data.recipient_email.trim().toLowerCase();
        const amount = Math.round(parsed.data.amount * 100) / 100;
        const description = (parsed.data.description || '').replace(/<[^>]*>/g, '').trim();

        const supabase = await createClient();
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return { success: false, message: 'Usuário não autenticado.' };
        }

        if (user.email?.toLowerCase() === recipientEmail) {
            return { success: false, message: 'Você não pode transferir para si mesmo.' };
        }

        const { data, error } = await supabase.rpc('transfer_funds', {
            p_sender_id: user.id,
            p_recipient_email: recipientEmail,
            p_amount: amount,
            p_description: description,
        });

        if (error) {
            console.error('Transfer RPC error:', error);
            return { success: false, message: 'Erro ao processar transferência.' };
        }

        const result = data as { success: boolean; message: string; data?: unknown };
        return {
            success: result.success,
            message: result.message,
            data: result.data,
        };
    } catch (error) {
        console.error('Transfer error:', error);
        return { success: false, message: 'Erro interno. Tente novamente.' };
    }
}
