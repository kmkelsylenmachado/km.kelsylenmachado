import React from 'react';
import { motion } from 'framer-motion';
import { Instagram } from 'lucide-react';
import { assets } from '@/config/assets';
import { appConfig } from '@/config/appConfig';

export default function HeroSection({ settings }) {
  return (
    <section className="min-h-[70vh] flex items-center justify-center px-6 pt-16 pb-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-12">
          
          {/* Profile Photo - Oval, left side */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex-shrink-0"
          >
            {settings?.profile_photo ? (
              <img
                src={settings.profile_photo}
                alt={settings?.artist_name || 'Artista'}
                className="object-cover border border-primary/30"
                style={{
                  width: '140px',
                  height: '180px',
                  borderRadius: '50% / 45%',
                }}
              />
            ) : (
              <div
                className="bg-secondary flex items-center justify-center border border-primary/30"
                style={{
                  width: '140px',
                  height: '180px',
                  borderRadius: '50% / 45%',
                }}
              >
                <span className="text-muted-foreground font-body text-sm">Foto</span>
              </div>
            )}
          </motion.div>

          {/* Name + KM logo + Bio */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col items-center md:items-start text-center md:text-left"
          >
            {/* KM logo above name */}
            <img
              src={assets.kmLogo}
              alt="KM"
              className="mb-2"
              style={{ height: '48px', width: 'auto', opacity: 0.92 }}
            />

            {/* Name */}
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl text-foreground tracking-tight mb-4 leading-tight">
              {settings?.artist_name || 'Seu Nome'}
            </h1>

            {/* Bio */}
            <p className="font-body text-muted-foreground text-sm md:text-base max-w-md leading-relaxed tracking-wide">
              {settings?.bio || 'Sua biografia aparecerá aqui. Edite pelo painel administrativo.'}
            </p>

            {/* Instagram button */}
            <a
              href={settings?.instagram_url || appConfig.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-5 text-muted-foreground hover:text-primary transition-colors text-xs tracking-widest uppercase font-body border border-border rounded-full px-4 py-2 hover:border-primary"
            >
              <Instagram className="w-4 h-4" />
              Instagram
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}