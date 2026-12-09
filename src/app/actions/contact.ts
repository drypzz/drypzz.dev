// src/app/actions/contact.ts
"use server";

export async function sendContactEmail(formData: { name: string; email: string; message: string }) {
    try {
        const serviceId = process.env.NEXT_PUBLIC_SERVICE_ID;
        const templateId = process.env.NEXT_PUBLIC_TEMPLATE_ID;
        const publicKey = process.env.NEXT_PUBLIC_PUBLIC_KEY;
        const privateKey = process.env.NEXT_PUBLIC_PRIVATE_KEY;

        if (!serviceId || !templateId || !publicKey) {
            throw new Error("Credenciais do EmailJS não configuradas no servidor.");
        }

        const now = new Date();
        const formattedHours = `${now.toLocaleTimeString('pt-BR', { hour: "2-digit", minute: "2-digit" })}h - ${now.toLocaleDateString('pt-BR')}`;

        const payload: Record<string, unknown> = {
            service_id: serviceId,
            template_id: templateId,
            user_id: publicKey,
            template_params: {
                from_name: formData.name,
                email: formData.email,
                message: formData.message,
                hours: formattedHours,
                year: now.getFullYear(),
            },
        };

        if (privateKey) {
            payload.accessToken = privateKey;
        }

        const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Falha ao comunicar com a API de email (${response.status}): ${errorText}`);
        }

        return { success: true };
    } catch (error) {
        console.error("ERRO NA SERVER ACTION (Contato):", error);
        return { success: false, error: "Falha ao enviar mensagem." };
    }
}