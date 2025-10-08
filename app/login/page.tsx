'use client';

export const dynamic = 'force-dynamic';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Eye, EyeOff } from 'lucide-react';
import type { LoginCredentials } from '@/types';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginCredentials) => {
    login(data);
  };

  return (
    <AuthLayout>
      <div className='min-h-screen bg-black relative overflow-hidden'>
        {/* Background Image */}
        <div className='absolute inset-0'>
          {/* Mobile Background */}
          <Image
            src='/images/bg-imagemobile.svg'
            alt='Background'
            fill
            className='object-cover md:hidden'
            priority
          />
          {/* Desktop Background */}
          <Image
            src='/images/bg-image.svg'
            alt='Background'
            fill
            className='object-cover hidden md:block'
            priority
          />
        </div>

        {/* Main Content */}
        <div className='relative z-10 flex items-center justify-center min-h-screen px-6'>
          {/* Glassmorphism Card */}
          <div className='w-[446px] bg-black/20 border border-[#181D27] backdrop-blur-[20px] rounded-2xl p-10 space-y-6'>
            {/* Logo Section */}
            <div className='flex items-center justify-center gap-3'>
              <Image
                src='/logos/main-logo.svg'
                alt='Sociality'
                width={30}
                height={30}
                className='w-[30px] h-[30px]'
              />
              <span className='text-white text-2xl font-bold leading-9'>
                Sociality
              </span>
            </div>

            {/* Title */}
            <h1 className='text-white text-2xl font-bold leading-9 text-center'>
              Welcome Back!
            </h1>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className='space-y-5'>
              {/* Email Field */}
              <div className='space-y-1'>
                <Label
                  htmlFor='email'
                  className='text-white text-sm font-bold leading-7 tracking-[-0.02em]'
                >
                  Email
                </Label>
                <div className='relative'>
                  <Input
                    id='email'
                    type='email'
                    placeholder='Enter your email'
                    className='w-full h-12 px-4 bg-[#0A0D12] border-[#181D27] text-white placeholder-[#535862] text-base leading-[30px] tracking-[-0.02em] rounded-xl focus:border-purple-500 focus:ring-purple-500'
                    {...register('email')}
                  />
                </div>
                {errors.email && (
                  <p className='text-red-500 text-sm'>{errors.email.message}</p>
                )}
              </div>

              {/* Password Field */}
              <div className='space-y-1'>
                <Label
                  htmlFor='password'
                  className='text-white text-sm font-bold leading-7 tracking-[-0.02em]'
                >
                  Password
                </Label>
                <div className='relative'>
                  <Input
                    id='password'
                    type={showPassword ? 'text' : 'password'}
                    placeholder='Enter your password'
                    className='w-full h-12 px-4 pr-12 bg-[#0A0D12] border-[#181D27] text-white placeholder-[#535862] text-base leading-[30px] tracking-[-0.02em] rounded-xl focus:border-purple-500 focus:ring-purple-500'
                    {...register('password')}
                  />
                  <button
                    type='button'
                    onClick={() => setShowPassword(!showPassword)}
                    className='absolute right-4 top-1/2 transform -translate-y-1/2 text-[#717680] hover:text-white transition-colors'
                  >
                    {showPassword ? (
                      <EyeOff className='h-5 w-5' strokeWidth={1.67} />
                    ) : (
                      <Eye className='h-5 w-5' strokeWidth={1.67} />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className='text-red-500 text-sm'>
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Login Button */}
              <Button
                type='submit'
                className='w-full h-12 bg-[#6936F2] text-white text-base font-bold leading-[30px] tracking-[-0.02em] rounded-full hover:opacity-90 transition-opacity'
                disabled={isLoading}
              >
                {isLoading ? 'Logging in...' : 'Login'}
              </Button>
            </form>

            {/* Register Link */}
            <div className='flex justify-center items-center gap-1'>
              <span className='text-white text-base leading-[30px] tracking-[-0.02em]'>
                Don&apos;t have an account?
              </span>
              <Link
                href='/register'
                className='text-[#7F51F9] text-base font-bold leading-[30px] tracking-[-0.02em] hover:opacity-80 transition-opacity'
              >
                Register
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
