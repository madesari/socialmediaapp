'use client';

export const dynamic = 'force-dynamic';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { AuthLayout } from '@/components/layout/AuthLayout';
import type { RegisterCredentials } from '@/types';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    username: z.string().min(3, 'Username must be at least 3 characters'),
    email: z.string().email('Invalid email address'),
    phone: z.string().min(10, 'Phone number must be at least 10 digits'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Confirm password is required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

type RegisterFormData = RegisterCredentials & {
  confirmPassword: string;
};

export default function RegisterPage() {
  const { register: registerUser, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterFormData) => {
    // Remove confirmPassword before sending to API
    const { confirmPassword, ...registerData } = data;
    registerUser(registerData);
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
        <div className='relative z-10 flex items-center justify-center min-h-screen px-6 py-4'>
          {/* Glassmorphism Card */}
          <div
            className='w-full max-w-[460px] bg-black/20 border border-[#181D27] rounded-2xl flex flex-col items-center py-6 px-8 gap-4'
            style={{ backdropFilter: 'blur(50px)' }}
          >
            {/* Logo Section */}
            <div className='flex flex-row items-center gap-2 w-auto h-7'>
              <Image
                src='/logos/main-logo.svg'
                alt='Sociality'
                width={24}
                height={24}
                className='w-6 h-6'
              />
              <span className='text-[#FDFDFD] text-xl font-bold leading-7'>
                Sociality
              </span>
            </div>

            {/* Title */}
            <h1 className='text-[#FDFDFD] text-xl font-bold leading-7 text-center w-auto h-7'>
              Register
            </h1>

            {/* Form */}
            <form
              onSubmit={handleSubmit(onSubmit)}
              className='w-full flex flex-col items-start gap-3'
            >
              {/* Name Field */}
              <div className='w-full flex flex-col items-start gap-1'>
                <Label
                  htmlFor='name'
                  className='w-full text-white text-xs font-bold leading-4 tracking-[-0.02em]'
                >
                  Name
                </Label>
                <Input
                  id='name'
                  placeholder='Enter your name'
                  className='w-full h-9 px-3 bg-[#0A0D12] border border-[#181D27] text-white placeholder-[#535862] text-sm leading-5 tracking-[-0.02em] rounded-lg focus:border-purple-500 focus:ring-purple-500'
                  {...register('name')}
                />
                {errors.name && (
                  <p className='text-red-500 text-sm'>{errors.name.message}</p>
                )}
              </div>

              {/* Username Field */}
              <div className='w-full flex flex-col items-start gap-1'>
                <Label
                  htmlFor='username'
                  className='w-full text-white text-xs font-bold leading-4 tracking-[-0.02em]'
                >
                  Username
                </Label>
                <Input
                  id='username'
                  placeholder='Enter your username'
                  className='w-full h-9 px-3 bg-[#0A0D12] border border-[#181D27] text-white placeholder-[#535862] text-sm leading-5 tracking-[-0.02em] rounded-lg focus:border-purple-500 focus:ring-purple-500'
                  {...register('username')}
                />
                {errors.username && (
                  <p className='text-red-500 text-sm'>
                    {errors.username.message}
                  </p>
                )}
              </div>

              {/* Email Field */}
              <div className='w-full flex flex-col items-start gap-1'>
                <Label
                  htmlFor='email'
                  className='w-full text-white text-xs font-bold leading-4 tracking-[-0.02em]'
                >
                  Email
                </Label>
                <Input
                  id='email'
                  type='email'
                  placeholder='Enter your email'
                  className='w-full h-9 px-3 bg-[#0A0D12] border border-[#181D27] text-white placeholder-[#535862] text-sm leading-5 tracking-[-0.02em] rounded-lg focus:border-purple-500 focus:ring-purple-500'
                  {...register('email')}
                />
                {errors.email && (
                  <p className='text-red-500 text-sm'>{errors.email.message}</p>
                )}
              </div>

              {/* Phone Number Field */}
              <div className='w-full flex flex-col items-start gap-1'>
                <Label
                  htmlFor='phone'
                  className='w-full text-white text-xs font-bold leading-4 tracking-[-0.02em]'
                >
                  Phone Number
                </Label>
                <Input
                  id='phone'
                  type='tel'
                  placeholder='Enter your phone number'
                  className='w-full h-9 px-3 bg-[#0A0D12] border border-[#181D27] text-white placeholder-[#535862] text-sm leading-5 tracking-[-0.02em] rounded-lg focus:border-purple-500 focus:ring-purple-500'
                  {...register('phone')}
                />
                {errors.phone && (
                  <p className='text-red-500 text-sm'>{errors.phone.message}</p>
                )}
              </div>

              {/* Password Field */}
              <div className='w-full flex flex-col items-start gap-1'>
                <Label
                  htmlFor='password'
                  className='w-full text-white text-xs font-bold leading-4 tracking-[-0.02em]'
                >
                  Password
                </Label>
                <div className='relative w-full'>
                  <Input
                    id='password'
                    type={showPassword ? 'text' : 'password'}
                    placeholder='Enter your password'
                    className='w-full h-9 px-3 bg-[#0A0D12] border border-[#181D27] text-white placeholder-[#535862] text-sm leading-5 tracking-[-0.02em] rounded-lg focus:border-purple-500 focus:ring-purple-500'
                    {...register('password')}
                  />
                  <button
                    type='button'
                    onClick={() => setShowPassword(!showPassword)}
                    className='absolute right-3 top-1/2 transform -translate-y-1/2 text-[#717680] hover:text-white transition-colors'
                  >
                    {showPassword ? (
                      <EyeOff className='h-4 w-4' strokeWidth={1.67} />
                    ) : (
                      <Eye className='h-4 w-4' strokeWidth={1.67} />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className='text-red-500 text-sm'>
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password Field */}
              <div className='w-full flex flex-col items-start gap-1'>
                <Label
                  htmlFor='confirmPassword'
                  className='w-full text-white text-xs font-bold leading-4 tracking-[-0.02em]'
                >
                  Confirm Password
                </Label>
                <div className='relative w-full'>
                  <Input
                    id='confirmPassword'
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder='Confirm your password'
                    className='w-full h-9 px-3 bg-[#0A0D12] border border-[#181D27] text-white placeholder-[#535862] text-sm leading-5 tracking-[-0.02em] rounded-lg focus:border-purple-500 focus:ring-purple-500'
                    {...register('confirmPassword')}
                  />
                  <button
                    type='button'
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className='absolute right-3 top-1/2 transform -translate-y-1/2 text-[#717680] hover:text-white transition-colors'
                  >
                    {showConfirmPassword ? (
                      <EyeOff className='h-4 w-4' strokeWidth={1.67} />
                    ) : (
                      <Eye className='h-4 w-4' strokeWidth={1.67} />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className='text-red-500 text-sm'>
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {/* Button Container */}
              <div className='w-full flex flex-col items-center gap-2'>
                {/* Register Button */}
                <Button
                  type='submit'
                  className='w-full h-9 bg-[#6936F2] text-[#FDFDFD] text-sm font-bold leading-5 tracking-[-0.02em] rounded-full hover:opacity-90 transition-opacity'
                  disabled={isLoading}
                >
                  {isLoading ? 'Creating account...' : 'Register'}
                </Button>

                {/* Login Link Container */}
                <div className='flex flex-row justify-center items-center gap-1 w-auto h-6'>
                  <span className='text-[#FDFDFD] text-sm font-[590] leading-6 tracking-[-0.02em]'>
                    Already have an account?
                  </span>
                  <Link
                    href='/login'
                    className='text-[#7F51F9] text-sm font-bold leading-6 tracking-[-0.02em] hover:opacity-80 transition-opacity'
                  >
                    Login
                  </Link>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}
