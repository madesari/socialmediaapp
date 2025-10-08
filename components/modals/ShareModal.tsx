'use client';

import React, { useState } from 'react';
import {
  X,
  Copy,
  Share2,
  MessageCircle,
  Mail,
  Twitter,
  Facebook,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import Image from 'next/image';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
  title: string;
  description?: string;
  imageUrl?: string;
}

export function ShareModal({
  isOpen,
  onClose,
  url,
  title,
  description = '',
  imageUrl,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast({
        title: 'Link copied!',
        description: 'The link has been copied to your clipboard',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to copy link',
        variant: 'destructive',
      });
    }
  };

  const handleNativeShare = async () => {
    const shareData = {
      title,
      text: description,
      url,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // Fallback to copy
        handleCopyLink();
      }
    } catch (err) {
      // User cancelled or error occurred
    }
  };

  const handleSocialShare = (platform: string) => {
    let shareUrl = '';

    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
          title
        )}&url=${encodeURIComponent(url)}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
          url
        )}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodeURIComponent(
          title + ' ' + url
        )}`;
        break;
      case 'telegram':
        shareUrl = `https://t.me/share/url?url=${encodeURIComponent(
          url
        )}&text=${encodeURIComponent(title)}`;
        break;
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-[70] flex items-center justify-center'>
      {/* Backdrop */}
      <div className='absolute inset-0 bg-black/80' onClick={onClose} />

      {/* Desktop Modal */}
      <div className='hidden md:flex relative flex-col w-[400px] bg-[#0A0D12] border border-[#181D27] rounded-2xl overflow-hidden'>
        {/* Header */}
        <div className='flex flex-row justify-between items-center p-6 border-b border-[#181D27]'>
          <h2 className='text-[#FDFDFD] text-lg font-bold leading-7 tracking-[-0.02em]'>
            Share
          </h2>
          <button
            onClick={onClose}
            className='w-8 h-8 flex items-center justify-center hover:bg-[#181D27] rounded-full transition-colors'
          >
            <X className='w-5 h-5 text-[#FDFDFD]' strokeWidth={2} />
          </button>
        </div>

        {/* Content */}
        <div className='flex flex-col p-6 gap-4'>
          {/* Share Options */}
          <div className='grid grid-cols-2 gap-3'>
            {/* Copy Link */}
            <button
              onClick={handleCopyLink}
              className='flex flex-col items-center gap-2 p-4 bg-[#181D27] rounded-lg hover:bg-[#2A2F3A] transition-colors'
            >
              <Copy className='w-6 h-6 text-[#FDFDFD]' strokeWidth={1.5} />
              <span className='text-[#FDFDFD] text-sm font-medium'>
                {copied ? 'Copied!' : 'Copy Link'}
              </span>
            </button>

            {/* Native Share */}
            <button
              onClick={handleNativeShare}
              className='flex flex-col items-center gap-2 p-4 bg-[#181D27] rounded-lg hover:bg-[#2A2F3A] transition-colors'
            >
              <Share2 className='w-6 h-6 text-[#FDFDFD]' strokeWidth={1.5} />
              <span className='text-[#FDFDFD] text-sm font-medium'>Share</span>
            </button>

            {/* Twitter */}
            <button
              onClick={() => handleSocialShare('twitter')}
              className='flex flex-col items-center gap-2 p-4 bg-[#181D27] rounded-lg hover:bg-[#2A2F3A] transition-colors'
            >
              <Twitter className='w-6 h-6 text-[#1DA1F2]' strokeWidth={1.5} />
              <span className='text-[#FDFDFD] text-sm font-medium'>
                Twitter
              </span>
            </button>

            {/* Facebook */}
            <button
              onClick={() => handleSocialShare('facebook')}
              className='flex flex-col items-center gap-2 p-4 bg-[#181D27] rounded-lg hover:bg-[#2A2F3A] transition-colors'
            >
              <Facebook className='w-6 h-6 text-[#1877F2]' strokeWidth={1.5} />
              <span className='text-[#FDFDFD] text-sm font-medium'>
                Facebook
              </span>
            </button>
          </div>

          {/* URL Preview */}
          <div className='p-3 bg-[#181D27] rounded-lg'>
            <p className='text-[#A4A7AE] text-xs font-medium mb-1'>Link</p>
            <p className='text-[#FDFDFD] text-sm font-normal break-all'>
              {url}
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Modal */}
      <div className='md:hidden fixed bottom-0 left-0 right-0 z-[70] animate-in slide-in-from-bottom duration-300'>
        <div className='flex flex-col bg-[#0A0D12] rounded-t-2xl border-t border-[#181D27]'>
          {/* Header */}
          <div className='flex flex-row justify-between items-center p-4 border-b border-[#181D27]'>
            <h2 className='text-[#FDFDFD] text-lg font-bold leading-7 tracking-[-0.02em]'>
              Share
            </h2>
            <button
              onClick={onClose}
              className='w-8 h-8 flex items-center justify-center hover:bg-[#181D27] rounded-full transition-colors'
            >
              <X className='w-5 h-5 text-[#FDFDFD]' strokeWidth={2} />
            </button>
          </div>

          {/* Content */}
          <div className='flex flex-col p-4 gap-4 pb-8'>
            {/* Share Options */}
            <div className='grid grid-cols-2 gap-3'>
              {/* Copy Link */}
              <button
                onClick={handleCopyLink}
                className='flex flex-col items-center gap-2 p-4 bg-[#181D27] rounded-lg hover:bg-[#2A2F3A] transition-colors'
              >
                <Copy className='w-6 h-6 text-[#FDFDFD]' strokeWidth={1.5} />
                <span className='text-[#FDFDFD] text-sm font-medium'>
                  {copied ? 'Copied!' : 'Copy Link'}
                </span>
              </button>

              {/* Native Share */}
              <button
                onClick={handleNativeShare}
                className='flex flex-col items-center gap-2 p-4 bg-[#181D27] rounded-lg hover:bg-[#2A2F3A] transition-colors'
              >
                <Share2 className='w-6 h-6 text-[#FDFDFD]' strokeWidth={1.5} />
                <span className='text-[#FDFDFD] text-sm font-medium'>
                  Share
                </span>
              </button>

              {/* Twitter */}
              <button
                onClick={() => handleSocialShare('twitter')}
                className='flex flex-col items-center gap-2 p-4 bg-[#181D27] rounded-lg hover:bg-[#2A2F3A] transition-colors'
              >
                <Twitter className='w-6 h-6 text-[#1DA1F2]' strokeWidth={1.5} />
                <span className='text-[#FDFDFD] text-sm font-medium'>
                  Twitter
                </span>
              </button>

              {/* Facebook */}
              <button
                onClick={() => handleSocialShare('facebook')}
                className='flex flex-col items-center gap-2 p-4 bg-[#181D27] rounded-lg hover:bg-[#2A2F3A] transition-colors'
              >
                <Facebook
                  className='w-6 h-6 text-[#1877F2]'
                  strokeWidth={1.5}
                />
                <span className='text-[#FDFDFD] text-sm font-medium'>
                  Facebook
                </span>
              </button>
            </div>

            {/* URL Preview */}
            <div className='p-3 bg-[#181D27] rounded-lg'>
              <p className='text-[#A4A7AE] text-xs font-medium mb-1'>Link</p>
              <p className='text-[#FDFDFD] text-sm font-normal break-all'>
                {url}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
