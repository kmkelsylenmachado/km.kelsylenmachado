import React from 'react';
import { siteSettingsService, portfolioService, availableArtService, productService } from '@/services';
import { useQuery } from '@tanstack/react-query';
import HeroSection from '../components/home/HeroSection';
import NavigationButtons from '../components/home/NavigationButtons';
import PortfolioPreview from '../components/home/PortfolioPreview';
import AvailablePreview from '../components/home/AvailablePreview';
import ShopPreview from '../components/home/ShopPreview';

export default function Home() {
  const { data: settingsList } = useQuery({
    queryKey: ['settings'],
    queryFn: () => siteSettingsService.list(),
    initialData: [],
  });

  const { data: portfolioItems } = useQuery({
    queryKey: ['portfolio-featured'],
    queryFn: () => portfolioService.filter({ featured: true }, '-created_date', 3),
    initialData: [],
  });

  const { data: availableItems } = useQuery({
    queryKey: ['available-featured'],
    queryFn: () => availableArtService.filter({ featured: true }, '-created_date', 3),
    initialData: [],
  });

  const { data: shopItems } = useQuery({
    queryKey: ['shop-featured'],
    queryFn: () => productService.list('-created_date', 3),
    initialData: [],
  });

  const settings = settingsList[0] || {};

  return (
    <div>
      <HeroSection settings={settings} />
      <NavigationButtons />
      <PortfolioPreview items={portfolioItems} />
      <AvailablePreview items={availableItems} />
      <ShopPreview items={shopItems} />
      </div>
  );
}