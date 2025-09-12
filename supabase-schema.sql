-- SignScribe Database Schema for Supabase
-- Run this in your Supabase SQL editor to set up the database

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    user_type VARCHAR(50) DEFAULT 'primary_user' CHECK (user_type IN ('primary_user', 'communication_partner', 'educator', 'researcher', 'general_public')),
    preferences JSONB DEFAULT '{
        "fontSize": "medium",
        "theme": "light",
        "colorblindMode": false,
        "reducedMotion": false,
        "defaultLanguage": "en",
        "defaultOutputLanguage": "en",
        "interfaceLanguage": "en"
    }'::jsonb,
    accessibility_settings JSONB DEFAULT '{
        "screenReaderOptimized": false,
        "keyboardNavigationOnly": false,
        "gestureNavigation": false,
        "vibrationFeedback": false,
        "visualIndicatorsOnly": false
    }'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create translations table
CREATE TABLE IF NOT EXISTS public.translations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    original_video_url TEXT,
    translated_text TEXT NOT NULL,
    confidence DECIMAL(5,2) CHECK (confidence >= 0 AND confidence <= 100),
    source_language VARCHAR(10) DEFAULT 'asl',
    target_language VARCHAR(10) NOT NULL,
    processing_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create translation_sessions table
CREATE TABLE IF NOT EXISTS public.translation_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    start_time TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    session_type VARCHAR(50) DEFAULT 'individual' CHECK (session_type IN ('individual', 'video_chat', 'group')),
    participants JSONB DEFAULT '[]'::jsonb,
    context TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create video_chat_rooms table
CREATE TABLE IF NOT EXISTS public.video_chat_rooms (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    room_code VARCHAR(20) UNIQUE NOT NULL,
    host_user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    participants JSONB DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    ended_at TIMESTAMP WITH TIME ZONE
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.translation_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.video_chat_rooms ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_profiles
CREATE POLICY "Users can view own profile" ON public.user_profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.user_profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.user_profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for translations
CREATE POLICY "Users can view own translations" ON public.translations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own translations" ON public.translations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for translation_sessions
CREATE POLICY "Users can view own sessions" ON public.translation_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions" ON public.translation_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions" ON public.translation_sessions
    FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for video_chat_rooms
CREATE POLICY "Users can view rooms they participate in" ON public.video_chat_rooms
    FOR SELECT USING (
        auth.uid() = host_user_id OR 
        auth.uid()::text = ANY(SELECT jsonb_array_elements_text(participants))
    );

CREATE POLICY "Authenticated users can create rooms" ON public.video_chat_rooms
    FOR INSERT WITH CHECK (auth.uid() = host_user_id);

CREATE POLICY "Host can update room" ON public.video_chat_rooms
    FOR UPDATE USING (auth.uid() = host_user_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create updated_at triggers
CREATE TRIGGER handle_updated_at BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Create indexes for better performance
CREATE INDEX idx_translations_user_id ON public.translations(user_id);
CREATE INDEX idx_translations_created_at ON public.translations(created_at DESC);
CREATE INDEX idx_translation_sessions_user_id ON public.translation_sessions(user_id);
CREATE INDEX idx_video_chat_rooms_room_code ON public.video_chat_rooms(room_code);
CREATE INDEX idx_video_chat_rooms_host_user_id ON public.video_chat_rooms(host_user_id);

-- Create a function to automatically create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_profiles (id, email, full_name)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1))
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();