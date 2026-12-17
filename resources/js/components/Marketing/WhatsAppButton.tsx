import React from 'react';
import { usePage } from '@inertiajs/react';
import { MessageCircle } from 'lucide-react';

export default function WhatsAppButton() {
    const { props } = usePage();
    const locale = (props.locale as string) || 'en';
    const settings = (props.siteSettings as Record<string, string>) || {};
    const isRtl = locale === 'ar';

    if (!settings.whatsapp_number) return null;

    // The link accepts digits only — strip "+", spaces, dashes, parentheses.
    const phone = settings.whatsapp_number.replace(/\D/g, '');
    if (!phone) return null;

    const message = isRtl
        ? 'مرحباً بوبا، أود التواصل معكم بخصوص منتجاتكم وخدماتكم.'
        : 'Hello Bupa, I\'d like to get in touch regarding your products and services.';

    // api.whatsapp.com, not wa.me: both are official click-to-chat links and
    // both deep-link into the app, but the short wa.me domain is routinely
    // blocked at the DNS layer by ISPs and filters, which fails as dnsNotFound.
    const href = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;

    // Fire-and-forget tracking. Never awaited, so navigation is never delayed
    // and the browser keeps treating the click as a direct user action.
    const track = () => {
        const payload = JSON.stringify({
            scenario: 'general',
            page: window.location.pathname,
        });

        try {
            if (navigator.sendBeacon) {
                const queued = navigator.sendBeacon(
                    '/api/contact/track',
                    new Blob([payload], { type: 'application/json' })
                );
                if (queued) return;
            }

            void fetch('/api/contact/track', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: payload,
                keepalive: true,
            }).catch(() => {});
        } catch {
            /* tracking must never block the chat */
        }
    };

    return (
        <div className={`fixed bottom-8 ${isRtl ? 'left-8' : 'right-8'} z-[100]`}>
            <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={track}
                title={isRtl ? 'تواصل عبر واتساب' : 'Chat on WhatsApp'}
                aria-label={isRtl ? 'تواصل عبر واتساب' : 'Chat on WhatsApp'}
                className="w-16 h-16 rounded-full shadow-2xl flex items-center justify-center text-white bg-emerald-600 transition-all duration-500 hover:scale-110 active:scale-95 relative"
            >
                <MessageCircle className="w-8 h-8" />
                <span className="absolute inset-0 animate-ping bg-emerald-500/30 rounded-full" />
            </a>
        </div>
    );
}
