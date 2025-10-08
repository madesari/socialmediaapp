'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { UserAvatar } from '@/components/users/UserAvatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { usersApi } from '@/lib/api';
import { toast } from '@/components/ui/use-toast';
import { getAvatarUrl } from '@/lib/images';
import Image from 'next/image';

export default function EditProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    phone: '',
    bio: '',
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Fetch current user data
  const {
    data: userData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['me'],
    queryFn: usersApi.getMe,
  });

  // Update form data when user data is loaded
  useEffect(() => {
    if (userData) {
      // Extract profile from the API response
      const userProfile = userData.profile || userData;
      setFormData({
        name: userProfile.name || '',
        username: userProfile.username || '',
        email: userProfile.email || '',
        phone: userProfile.phone || '',
        bio: userProfile.bio || '',
      });
    }
  }, [userData]);

  // Extract user profile from the API response
  const user = userData?.profile || userData;

  // Update form data when user data changes
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        username: user.username || '',
        email: user.email || '',
        phone: user.phone || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: (data: any) => {
      const formData = new FormData();

      // Add all form fields (including empty values as per API docs)
      formData.append('name', data.name || '');
      formData.append('username', data.username || '');
      formData.append('email', data.email || '');
      formData.append('phone', data.phone || '');
      formData.append('bio', data.bio || '');

      // Add avatar file if selected, otherwise send empty value
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }
      // Don't append empty avatar field - let's test without it first

      // Debug: Log FormData contents
      console.log('FormData contents:');
      for (const [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
      }

      return usersApi.updateMe(formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
      toast({
        title: 'Profile updated',
        description: 'Your profile has been updated successfully',
      });
      router.back();
    },
    onError: (error: any) => {
      console.error('Profile update error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);

      toast({
        title: 'Error',
        description:
          error.response?.data?.message || 'Failed to update profile',
        variant: 'destructive',
      });
    },
  });

  const validateField = (field: string, value: string): string => {
    switch (field) {
      case 'name':
        return value.trim() === '' ? 'Name is required' : '';
      case 'username':
        return value.trim() === '' ? 'Username is required' : '';
      case 'email':
        if (value.trim() === '') return 'Email is required';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return !emailRegex.test(value) ? 'Please enter a valid email' : '';
      case 'phone':
        if (value.trim() === '') return 'Phone number is required';
        // Phone number should start with +62
        if (!value.startsWith('+62')) {
          return 'Phone number must start with +62';
        }
        return '';
      case 'bio':
        return value.trim() === '' ? 'Bio is required' : '';
      default:
        return '';
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const handleInputBlur = (field: string) => {
    setTouched((prev) => ({
      ...prev,
      [field]: true,
    }));

    const error = validateField(
      field,
      formData[field as keyof typeof formData]
    );
    setErrors((prev) => ({
      ...prev,
      [field]: error,
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    const fields = ['name', 'username', 'email', 'phone', 'bio'];

    fields.forEach((field) => {
      const error = validateField(
        field,
        formData[field as keyof typeof formData]
      );
      if (error) {
        newErrors[field] = error;
      }
    });

    setErrors(newErrors);
    setTouched(fields.reduce((acc, field) => ({ ...acc, [field]: true }), {}));

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    updateProfileMutation.mutate(formData);
  };

  const handleBack = () => {
    router.back();
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          title: 'Invalid file type',
          description: 'Please select an image file',
          variant: 'destructive',
        });
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: 'File too large',
          description: 'Please select an image smaller than 5MB',
          variant: 'destructive',
        });
        return;
      }

      setAvatarFile(file);

      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setAvatarPreview(previewUrl);
    }
  };

  const triggerAvatarInput = () => {
    const input = document.getElementById('avatar-input') as HTMLInputElement;
    input?.click();
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className='w-full bg-black min-h-screen flex items-center justify-center'>
          <div className='text-white'>Loading...</div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout showBottomNavigation={false}>
      <div className='w-full bg-black min-h-screen'>
        {/* Mobile Header */}
        <div className='md:hidden fixed top-0 left-0 right-0 z-50 bg-black border-b border-[#181D27]'>
          <div className='flex flex-row justify-between items-center px-4 h-16'>
            {/* Back Arrow and Title */}
            <div className='flex flex-row items-center gap-2 flex-1'>
              <button
                onClick={handleBack}
                className='w-6 h-6 flex items-center justify-center hover:bg-[#181D27] rounded-full transition-colors'
              >
                <ArrowLeft
                  className='w-4 h-4 text-[#FDFDFD]'
                  strokeWidth={1.875}
                />
              </button>
              <h1 className='text-[#FDFDFD] text-base font-bold leading-[30px] tracking-[-0.02em]'>
                Edit Profile
              </h1>
            </div>

            {/* User Avatar (Mobile) */}
            <div className='w-10 h-10 rounded-full overflow-hidden'>
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt='Avatar preview'
                  className='w-full h-full object-cover'
                />
              ) : (
                <UserAvatar user={user} size='md' className='w-full h-full' />
              )}
            </div>
          </div>
        </div>

        {/* Main Container */}
        <div className='w-full max-w-[600px] lg:max-w-[700px] xl:max-w-[800px] mx-auto pt-20 md:pt-[120px] px-4 md:px-0'>
          {/* Desktop Header */}
          <div className='hidden md:flex flex-row items-center gap-3 mb-8'>
            {/* Back Arrow */}
            <button
              onClick={handleBack}
              className='w-8 h-8 flex items-center justify-center hover:bg-[#181D27] rounded-full transition-colors'
            >
              <ArrowLeft className='w-5 h-5 text-[#FDFDFD]' strokeWidth={2.5} />
            </button>

            {/* Title */}
            <h1 className='text-[#FDFDFD] text-2xl font-bold leading-9 tracking-[-0.02em]'>
              Edit Profile
            </h1>
          </div>

          {/* Form Container */}
          <div className='flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-12 pt-4 md:pt-0'>
            {/* Avatar Section */}
            <div className='flex flex-col items-center gap-4 w-full md:w-[160px]'>
              {/* Avatar */}
              <div className='w-20 h-20 md:w-[130px] md:h-[130px] rounded-full overflow-hidden'>
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt='Avatar preview'
                    className='w-full h-full object-cover'
                  />
                ) : (
                  <UserAvatar user={user} size='xl' className='w-full h-full' />
                )}
              </div>

              {/* Hidden file input */}
              <input
                id='avatar-input'
                type='file'
                accept='image/*'
                onChange={handleAvatarChange}
                className='hidden'
              />

              {/* Change Photo Button */}
              <Button
                type='button'
                onClick={triggerAvatarInput}
                className='w-[160px] h-10 md:h-12 border border-[#181D27] bg-transparent text-[#FDFDFD] text-sm md:text-base font-bold leading-7 md:leading-[30px] tracking-[-0.01em] md:tracking-[-0.02em] rounded-full hover:bg-[#181D27] hover:border-[#181D27]'
              >
                Change Photo
              </Button>
            </div>

            {/* Form Section */}
            <form
              onSubmit={handleSubmit}
              className='flex flex-col gap-4 md:gap-6 w-full md:flex-1'
            >
              {/* Name Field */}
              <div className='flex flex-col gap-0.5 w-full'>
                <Label className='text-[#FFFFFF] text-sm font-bold leading-7 tracking-[-0.02em]'>
                  Name
                </Label>
                <div className='relative'>
                  <Input
                    type='text'
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    onBlur={() => handleInputBlur('name')}
                    placeholder='Enter your name'
                    className={`w-full h-12 bg-[#0A0D12] border rounded-xl text-[#FDFDFD] text-base font-medium leading-[30px] tracking-[-0.02em] placeholder:text-[#535862] focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 ${
                      errors.name && touched.name
                        ? 'border-[#B41759] focus:border-[#B41759]'
                        : 'border-[#181D27] focus:border-[#6936F2]'
                    }`}
                  />
                </div>
                {errors.name && touched.name && (
                  <div className='text-[#B41759] text-sm font-medium leading-7 tracking-[-0.03em]'>
                    {errors.name}
                  </div>
                )}
              </div>

              {/* Username Field */}
              <div className='flex flex-col gap-0.5 w-full'>
                <Label className='text-[#FFFFFF] text-sm font-bold leading-7 tracking-[-0.02em]'>
                  Username
                </Label>
                <div className='relative'>
                  <Input
                    type='text'
                    value={formData.username}
                    onChange={(e) =>
                      handleInputChange('username', e.target.value)
                    }
                    onBlur={() => handleInputBlur('username')}
                    placeholder='Enter your username'
                    className={`w-full h-12 bg-[#0A0D12] border rounded-xl text-[#FDFDFD] text-base font-medium leading-[30px] tracking-[-0.02em] placeholder:text-[#535862] focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 ${
                      errors.username && touched.username
                        ? 'border-[#B41759] focus:border-[#B41759]'
                        : 'border-[#181D27] focus:border-[#6936F2]'
                    }`}
                  />
                </div>
                {errors.username && touched.username && (
                  <div className='text-[#B41759] text-sm font-medium leading-7 tracking-[-0.03em]'>
                    {errors.username}
                  </div>
                )}
              </div>

              {/* Email Field */}
              <div className='flex flex-col gap-0.5 w-full'>
                <Label className='text-[#FFFFFF] text-sm font-bold leading-7 tracking-[-0.02em]'>
                  Email
                </Label>
                <div className='relative'>
                  <Input
                    type='email'
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    onBlur={() => handleInputBlur('email')}
                    placeholder='Enter your email'
                    className={`w-full h-12 bg-[#0A0D12] border rounded-xl text-[#FDFDFD] text-base font-medium leading-[30px] tracking-[-0.02em] placeholder:text-[#535862] focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 ${
                      errors.email && touched.email
                        ? 'border-[#B41759] focus:border-[#B41759]'
                        : 'border-[#181D27] focus:border-[#6936F2]'
                    }`}
                  />
                </div>
                {errors.email && touched.email && (
                  <div className='text-[#B41759] text-sm font-medium leading-7 tracking-[-0.03em]'>
                    {errors.email}
                  </div>
                )}
              </div>

              {/* Phone Field */}
              <div className='flex flex-col gap-0.5 w-full'>
                <Label className='text-[#FFFFFF] text-sm font-bold leading-7 tracking-[-0.02em]'>
                  Phone
                </Label>
                <div className='relative'>
                  <Input
                    type='tel'
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    onBlur={() => handleInputBlur('phone')}
                    placeholder='+628123456789'
                    className={`w-full h-12 bg-[#0A0D12] border rounded-xl text-[#FDFDFD] text-base font-medium leading-[30px] tracking-[-0.02em] placeholder:text-[#535862] focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 ${
                      errors.phone && touched.phone
                        ? 'border-[#B41759] focus:border-[#B41759]'
                        : 'border-[#181D27] focus:border-[#6936F2]'
                    }`}
                  />
                </div>
                {errors.phone && touched.phone && (
                  <div className='text-[#B41759] text-sm font-medium leading-7 tracking-[-0.03em]'>
                    {errors.phone}
                  </div>
                )}
              </div>

              {/* Bio Field */}
              <div className='flex flex-col gap-0.5 w-full'>
                <Label className='text-[#FFFFFF] text-sm font-bold leading-7 tracking-[-0.02em]'>
                  Bio
                </Label>
                <div className='relative'>
                  <Textarea
                    value={formData.bio}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                    onBlur={() => handleInputBlur('bio')}
                    placeholder='Tell us about yourself'
                    rows={3}
                    className={`w-full min-h-[101px] bg-[#0A0D12] border rounded-xl text-[#FDFDFD] text-base font-normal leading-[30px] tracking-[-0.02em] placeholder:text-[#535862] focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0 resize-none ${
                      errors.bio && touched.bio
                        ? 'border-[#B41759] focus:border-[#B41759]'
                        : 'border-[#181D27] focus:border-[#6936F2]'
                    }`}
                  />
                </div>
                {errors.bio && touched.bio && (
                  <div className='text-[#B41759] text-sm font-medium leading-7 tracking-[-0.03em]'>
                    {errors.bio}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <Button
                type='submit'
                disabled={updateProfileMutation.isPending}
                className='w-full h-10 md:h-12 bg-[#6936F2] text-[#FDFDFD] text-sm md:text-base font-bold leading-7 md:leading-[30px] tracking-[-0.01em] md:tracking-[-0.02em] rounded-full hover:bg-[#5A2ED1] transition-colors disabled:opacity-50'
              >
                {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
