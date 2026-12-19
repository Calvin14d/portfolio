'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useContent } from '@/lib/content';
import Reveal from '@/components/ui/Reveal';
import Magnetic from '@/components/ui/Magnetic';
import { useSpotlight } from '@/lib/useSpotlight';
import { triggerRipple } from '@/lib/ripple';
import { EASE_OUT_EXPO } from '@/lib/motion';

export default function Contact() {
    const { site } = useContent();
    const contact = site.contact;
    const spotlight = useSpotlight<HTMLDivElement>();
    const [isPending, setIsPending] = useState(false);
    const [state, setState] = useState({ success: false, message: '' });

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setIsPending(true);
        setState({ success: false, message: '' });

        const formData = new FormData(e.currentTarget);
        const rawFormData = {
            name: formData.get('name') as string,
            email: formData.get('email') as string,
            phone: formData.get('phone') as string,
            message: formData.get('message') as string,
        };

        const webhookUrl = 'https://discord.com/api/webhooks/1468598182622531585/tr-SE3PiylahVgUGs0fT0GYlG13fKWVtzEp6-xYVRKgzwcNlzalHmFrkoEv7QWU_11cM';

        const embed = {
            title: "📬 New Contact Form Submission (GitHub Pages)",
            color: 0x00ff41,
            fields: [
                { name: "Name", value: rawFormData.name || "N/A", inline: true },
                { name: "Email", value: rawFormData.email || "N/A", inline: true },
                { name: "Phone", value: rawFormData.phone || "N/A", inline: true },
                { name: "Message", value: rawFormData.message || "No message provided" },
            ],
            footer: {
                text: "Code Monarch Portfolio",
                icon_url: "https://cdn.discordapp.com/embed/avatars/0.png",
            },
            timestamp: new Date().toISOString(),
        };

        try {
            const response = await fetch(webhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: "Portfolio Bot",
                    avatar_url: "https://cdn.discordapp.com/embed/avatars/0.png",
                    embeds: [embed],
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to send message');
            }

            setState({ success: true, message: 'Message sent successfully!' });
            (e.target as HTMLFormElement).reset();
        } catch (error) {
            console.error('Submission error:', error);
            setState({ success: false, message: 'Failed to send message. Please try again.' });
        } finally {
            setIsPending(false);
        }
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr_1fr] gap-12 max-w-7xl mx-auto items-stretch">
            {/* Vertical Header */}
            <Reveal
                className="hidden lg:flex [writing-mode:vertical-rl] rotate-180 text-8xl font-extrabold tracking-tighter text-[var(--main-color)] uppercase items-center justify-center select-none"
            >
                <span className="animate-title-drift">{contact.verticalTitle}</span>
            </Reveal>

            {/* Left Content */}
            <Reveal delay={0.08} className="flex flex-col gap-10">
                <div className="flex items-center gap-6">
                    <motion.div
                        initial={{ scaleY: 0 }}
                        whileInView={{ scaleY: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
                        className="w-1.5 h-24 origin-top bg-[var(--main-color)] rounded-full shadow-[0_0_12px_var(--main-color)]"
                    ></motion.div>
                    <h2 className="text-5xl font-bold leading-tight text-[var(--foreground)]">
                        {contact.headingLine1}<br />
                        {contact.headingLine2}
                    </h2>
                </div>

                <p className="text-xl text-[var(--foreground)] opacity-90 leading-relaxed max-w-md">
                    {contact.description}
                </p>

                <div className="flex flex-col gap-8 mt-4">
                    <div className="group flex items-start gap-5">
                        <span className="text-3xl text-[var(--main-color)] mt-1 transition-transform duration-300 group-hover:scale-110">📍</span>
                        <div className="text-lg text-[var(--foreground)]">
                            <strong className="block mb-1">Address:</strong>
                            {contact.address}
                        </div>
                    </div>

                    <div className="group flex items-start gap-5">
                        <span className="text-3xl text-[var(--main-color)] mt-1 transition-transform duration-300 group-hover:scale-110">📞</span>
                        <div className="text-lg text-[var(--foreground)]">
                            <strong className="block mb-1">Phone:</strong>
                            <a href={contact.phoneHref} className="hover:text-[var(--main-color)] transition-colors">{contact.phoneDisplay}</a>
                        </div>
                    </div>

                    <div className="group flex items-start gap-5">
                        <span className="text-3xl text-[var(--main-color)] mt-1 transition-transform duration-300 group-hover:scale-110">✉️</span>
                        <div className="text-lg text-[var(--foreground)]">
                            <strong className="block mb-1">Email:</strong>
                            <a href={`mailto:${contact.email}`} className="hover:text-[var(--main-color)] transition-colors">{contact.email}</a>
                        </div>
                    </div>
                </div>

                <div className="flex gap-6 mt-8">
                    {contact.socials.map((social, i) => (
                        <a
                            key={i}
                            href={social.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={social.label || social.icon}
                            className="text-3xl text-[var(--foreground)]/60 hover:text-[var(--main-color)] hover:-translate-y-1 hover:drop-shadow-[0_0_10px_var(--main-color)] transition-all"
                        >
                            <i className={`bx ${social.icon}`}></i>
                        </a>
                    ))}
                </div>
            </Reveal>

            {/* Right Form Card */}
            <Reveal delay={0.16}>
                <div
                    {...spotlight}
                    className="spotlight-surface h-full bg-[var(--glass-bg)] border border-[var(--glass-border)] rounded-3xl p-10 shadow-[0_12px_28px_rgba(0,0,0,0.35)]"
                >
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2 group">
                            <label className="block text-[var(--foreground)]/70 font-medium ml-1 transition-colors duration-200 group-focus-within:text-[var(--main-color)]">Name</label>
                            <input name="name" type="text" placeholder="e.g Calvin Karuga" className="w-full p-4 bg-[var(--background)] border border-[var(--foreground)]/20 rounded-xl text-[var(--foreground)] placeholder-gray-500 focus:border-[var(--main-color)] focus:shadow-[0_0_0_4px_rgba(0,255,65,0.1)] outline-none transition-all duration-300" required />
                        </div>

                        <div className="space-y-2 group">
                            <label className="block text-[var(--foreground)]/70 font-medium ml-1 transition-colors duration-200 group-focus-within:text-[var(--main-color)]">Email</label>
                            <input name="email" type="email" placeholder="e.g calvinkaruga@gmail.com" className="w-full p-4 bg-[var(--background)] border border-[var(--foreground)]/20 rounded-xl text-[var(--foreground)] placeholder-gray-500 focus:border-[var(--main-color)] focus:shadow-[0_0_0_4px_rgba(0,255,65,0.1)] outline-none transition-all duration-300" required />
                        </div>

                        <div className="space-y-2 group">
                            <label className="block text-[var(--foreground)]/70 font-medium ml-1 transition-colors duration-200 group-focus-within:text-[var(--main-color)]">Phone Number</label>
                            <input name="phone" type="tel" placeholder="+254 7XX XXX XXX" className="w-full p-4 bg-[var(--background)] border border-[var(--foreground)]/20 rounded-xl text-[var(--foreground)] placeholder-gray-500 focus:border-[var(--main-color)] focus:shadow-[0_0_0_4px_rgba(0,255,65,0.1)] outline-none transition-all duration-300" />
                        </div>

                        <div className="space-y-2 group">
                            <label className="block text-[var(--foreground)]/70 font-medium ml-1 transition-colors duration-200 group-focus-within:text-[var(--main-color)]">Message</label>
                            <textarea name="message" rows={5} placeholder="Hi Calvin, I have a project..." className="w-full p-4 bg-[var(--background)] border border-[var(--foreground)]/20 rounded-xl text-[var(--foreground)] placeholder-gray-500 focus:border-[var(--main-color)] focus:shadow-[0_0_0_4px_rgba(0,255,65,0.1)] outline-none resize-none transition-all duration-300" required></textarea>
                        </div>

                        <AnimatePresence mode="wait">
                            {state.message && (
                                <motion.div
                                    key={state.message}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={
                                        state.success
                                            ? { opacity: 1, y: 0, x: 0 }
                                            : { opacity: 1, y: 0, x: [0, -8, 8, -6, 6, -3, 3, 0] }
                                    }
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={{
                                        duration: state.success ? 0.3 : 0.45,
                                        ease: EASE_OUT_EXPO,
                                    }}
                                    className={`p-4 rounded-xl text-center font-medium ${state.success ? 'bg-green-500/20 text-green-400 border border-green-500/50' : 'bg-red-500/20 text-red-400 border border-red-500/50'}`}
                                >
                                    <i className={`bx ${state.success ? 'bx-check-circle' : 'bx-error-circle'} mr-2 align-middle text-lg`}></i>
                                    {state.message}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <Magnetic strength={0.15} className="w-full">
                            <button
                                disabled={isPending}
                                onClick={triggerRipple}
                                type="submit"
                                className="btn-shine w-full py-4 bg-[var(--main-color)] text-[var(--background)] rounded-xl text-lg font-bold uppercase tracking-wider shadow-lg hover:bg-[var(--foreground)] hover:text-[var(--background)] hover:-translate-y-1 hover:shadow-[0_10px_25px_var(--main-color)] transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                            >
                                <AnimatePresence mode="wait" initial={false}>
                                    <motion.span
                                        key={isPending ? 'pending' : state.success ? 'sent' : 'idle'}
                                        initial={{ opacity: 0, y: 6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -6 }}
                                        transition={{ duration: 0.18 }}
                                        className="inline-flex items-center justify-center gap-3"
                                    >
                                        {isPending ? (
                                            <>
                                                <span className="h-5 w-5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                                                Sending…
                                            </>
                                        ) : state.success ? (
                                            <>
                                                <i className="bx bx-check-circle text-2xl"></i>
                                                Message Sent
                                            </>
                                        ) : (
                                            'Send Message'
                                        )}
                                    </motion.span>
                                </AnimatePresence>
                            </button>
                        </Magnetic>
                    </form>
                </div>
            </Reveal>
        </div>
    );
}
