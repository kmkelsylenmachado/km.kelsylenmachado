import React from 'react';
import {
  Instagram, MessageCircle, Mail, Globe, Heart, ShoppingBag,
  Music, Camera, Video, Link as LinkIcon, Youtube, Facebook,
  Twitter, Linkedin, ExternalLink, Star, User, Phone, MapPin, Clock,
} from 'lucide-react';

const iconMap = {
  instagram: Instagram,
  whatsapp: MessageCircle,
  mail: Mail,
  globe: Globe,
  heart: Heart,
  shopping: ShoppingBag,
  music: Music,
  camera: Camera,
  video: Video,
  link: LinkIcon,
  youtube: Youtube,
  facebook: Facebook,
  twitter: Twitter,
  linkedin: Linkedin,
  external: ExternalLink,
  star: Star,
  user: User,
  phone: Phone,
  location: MapPin,
  clock: Clock,
};

export const iconOptions = [
  { value: '', label: 'Nenhum' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'mail', label: 'E-mail' },
  { value: 'globe', label: 'Website' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'music', label: 'TikTok' },
  { value: 'heart', label: 'Coração' },
  { value: 'camera', label: 'Câmera' },
  { value: 'video', label: 'Vídeo' },
  { value: 'external', label: 'Link Externo' },
  { value: 'star', label: 'Estrela' },
  { value: 'user', label: 'Usuário' },
  { value: 'phone', label: 'Telefone' },
  { value: 'location', label: 'Localização' },
  { value: 'clock', label: 'Relógio' },
];

export default function DynamicIcon({ name, className = 'w-5 h-5' }) {
  const Icon = iconMap[name?.toLowerCase()];
  if (!Icon) return null;
  return <Icon className={className} />;
}