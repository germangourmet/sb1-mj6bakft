/*
  # Queue Management SaaS Schema

  ## Overview
  This migration creates a comprehensive queue management system for multi-tenant SaaS businesses.

  ## New Tables
  
  ### 1. businesses
  - `id` (uuid, primary key) - Unique business identifier
  - `owner_id` (uuid, foreign key to auth.users) - Business owner
  - `name` (text) - Business name
  - `slug` (text, unique) - URL-friendly business identifier
  - `industry` (text) - Business industry type
  - `timezone` (text) - Business timezone
  - `country` (text) - Business country
  - `logo_url` (text) - Business logo
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. queues
  - `id` (uuid, primary key) - Unique queue identifier
  - `business_id` (uuid, foreign key) - Associated business
  - `name` (text) - Queue name (e.g., "Customer Service", "Returns")
  - `description` (text) - Queue description
  - `max_capacity` (integer) - Maximum queue capacity
  - `estimated_wait_time` (integer) - Average wait time in minutes
  - `is_active` (boolean) - Queue active status
  - `color` (text) - UI color theme for queue
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 3. queue_customers
  - `id` (uuid, primary key) - Unique customer entry identifier
  - `queue_id` (uuid, foreign key) - Associated queue
  - `name` (text) - Customer name
  - `email` (text) - Customer email
  - `phone` (text) - Customer phone
  - `position` (integer) - Position in queue
  - `status` (text) - waiting, serving, completed, cancelled
  - `priority` (text) - normal, high, urgent
  - `notes` (text) - Additional notes
  - `joined_at` (timestamptz) - When customer joined queue
  - `served_at` (timestamptz) - When service started
  - `completed_at` (timestamptz) - When service completed
  - `created_at` (timestamptz) - Creation timestamp

  ### 4. queue_analytics
  - `id` (uuid, primary key) - Unique analytics record
  - `queue_id` (uuid, foreign key) - Associated queue
  - `date` (date) - Analytics date
  - `total_customers` (integer) - Total customers served
  - `avg_wait_time` (integer) - Average wait time in minutes
  - `avg_service_time` (integer) - Average service time in minutes
  - `peak_hour` (integer) - Busiest hour of day
  - `customer_satisfaction` (decimal) - AI-predicted satisfaction score
  - `created_at` (timestamptz) - Creation timestamp

  ### 5. business_members
  - `id` (uuid, primary key) - Unique member record
  - `business_id` (uuid, foreign key) - Associated business
  - `user_id` (uuid, foreign key to auth.users) - Team member
  - `role` (text) - owner, admin, staff
  - `created_at` (timestamptz) - Creation timestamp

  ## Security
  - Enable RLS on all tables
  - Users can only access their own business data
  - Business owners/admins can manage queues
  - Staff can view and update queue customers
  - Public users can join queues (separate policy)
*/

-- Create businesses table
CREATE TABLE IF NOT EXISTS businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  industry text DEFAULT 'general',
  timezone text DEFAULT 'America/New_York',
  country text DEFAULT 'US',
  logo_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create queues table
CREATE TABLE IF NOT EXISTS queues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text DEFAULT '',
  max_capacity integer DEFAULT 100,
  estimated_wait_time integer DEFAULT 15,
  is_active boolean DEFAULT true,
  color text DEFAULT '#3B82F6',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create queue_customers table
CREATE TABLE IF NOT EXISTS queue_customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_id uuid REFERENCES queues(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  email text,
  phone text,
  position integer NOT NULL,
  status text DEFAULT 'waiting',
  priority text DEFAULT 'normal',
  notes text DEFAULT '',
  joined_at timestamptz DEFAULT now(),
  served_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create queue_analytics table
CREATE TABLE IF NOT EXISTS queue_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  queue_id uuid REFERENCES queues(id) ON DELETE CASCADE NOT NULL,
  date date NOT NULL,
  total_customers integer DEFAULT 0,
  avg_wait_time integer DEFAULT 0,
  avg_service_time integer DEFAULT 0,
  peak_hour integer DEFAULT 12,
  customer_satisfaction decimal DEFAULT 0.0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(queue_id, date)
);

-- Create business_members table
CREATE TABLE IF NOT EXISTS business_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid REFERENCES businesses(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role text DEFAULT 'staff',
  created_at timestamptz DEFAULT now(),
  UNIQUE(business_id, user_id)
);

-- Enable Row Level Security
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE queues ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE queue_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_members ENABLE ROW LEVEL SECURITY;

-- Businesses policies
CREATE POLICY "Users can view businesses they own or are members of"
  ON businesses FOR SELECT
  TO authenticated
  USING (
    owner_id = auth.uid() OR
    id IN (
      SELECT business_id FROM business_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create their own businesses"
  ON businesses FOR INSERT
  TO authenticated
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Business owners can update their businesses"
  ON businesses FOR UPDATE
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

-- Queues policies
CREATE POLICY "Users can view queues from their businesses"
  ON queues FOR SELECT
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
      UNION
      SELECT business_id FROM business_members WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Business owners and admins can create queues"
  ON queues FOR INSERT
  TO authenticated
  WITH CHECK (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
      UNION
      SELECT business_id FROM business_members WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Business owners and admins can update queues"
  ON queues FOR UPDATE
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
      UNION
      SELECT business_id FROM business_members WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    )
  )
  WITH CHECK (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
      UNION
      SELECT business_id FROM business_members WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    )
  );

CREATE POLICY "Business owners and admins can delete queues"
  ON queues FOR DELETE
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
      UNION
      SELECT business_id FROM business_members WHERE user_id = auth.uid() AND role IN ('owner', 'admin')
    )
  );

-- Queue customers policies
CREATE POLICY "Business members can view queue customers"
  ON queue_customers FOR SELECT
  TO authenticated
  USING (
    queue_id IN (
      SELECT q.id FROM queues q
      INNER JOIN businesses b ON q.business_id = b.id
      WHERE b.owner_id = auth.uid()
      OR b.id IN (SELECT business_id FROM business_members WHERE user_id = auth.uid())
    )
  );

CREATE POLICY "Business members can add customers to queue"
  ON queue_customers FOR INSERT
  TO authenticated
  WITH CHECK (
    queue_id IN (
      SELECT q.id FROM queues q
      INNER JOIN businesses b ON q.business_id = b.id
      WHERE b.owner_id = auth.uid()
      OR b.id IN (SELECT business_id FROM business_members WHERE user_id = auth.uid())
    )
  );

CREATE POLICY "Business members can update queue customers"
  ON queue_customers FOR UPDATE
  TO authenticated
  USING (
    queue_id IN (
      SELECT q.id FROM queues q
      INNER JOIN businesses b ON q.business_id = b.id
      WHERE b.owner_id = auth.uid()
      OR b.id IN (SELECT business_id FROM business_members WHERE user_id = auth.uid())
    )
  )
  WITH CHECK (
    queue_id IN (
      SELECT q.id FROM queues q
      INNER JOIN businesses b ON q.business_id = b.id
      WHERE b.owner_id = auth.uid()
      OR b.id IN (SELECT business_id FROM business_members WHERE user_id = auth.uid())
    )
  );

CREATE POLICY "Business members can delete queue customers"
  ON queue_customers FOR DELETE
  TO authenticated
  USING (
    queue_id IN (
      SELECT q.id FROM queues q
      INNER JOIN businesses b ON q.business_id = b.id
      WHERE b.owner_id = auth.uid()
      OR b.id IN (SELECT business_id FROM business_members WHERE user_id = auth.uid())
    )
  );

-- Queue analytics policies
CREATE POLICY "Business members can view analytics"
  ON queue_analytics FOR SELECT
  TO authenticated
  USING (
    queue_id IN (
      SELECT q.id FROM queues q
      INNER JOIN businesses b ON q.business_id = b.id
      WHERE b.owner_id = auth.uid()
      OR b.id IN (SELECT business_id FROM business_members WHERE user_id = auth.uid())
    )
  );

CREATE POLICY "System can insert analytics"
  ON queue_analytics FOR INSERT
  TO authenticated
  WITH CHECK (
    queue_id IN (
      SELECT q.id FROM queues q
      INNER JOIN businesses b ON q.business_id = b.id
      WHERE b.owner_id = auth.uid()
      OR b.id IN (SELECT business_id FROM business_members WHERE user_id = auth.uid())
    )
  );

-- Business members policies
CREATE POLICY "Users can view members of their businesses"
  ON business_members FOR SELECT
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
    ) OR user_id = auth.uid()
  );

CREATE POLICY "Business owners can add members"
  ON business_members FOR INSERT
  TO authenticated
  WITH CHECK (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
    )
  );

CREATE POLICY "Business owners can remove members"
  ON business_members FOR DELETE
  TO authenticated
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_businesses_owner_id ON businesses(owner_id);
CREATE INDEX IF NOT EXISTS idx_businesses_slug ON businesses(slug);
CREATE INDEX IF NOT EXISTS idx_queues_business_id ON queues(business_id);
CREATE INDEX IF NOT EXISTS idx_queue_customers_queue_id ON queue_customers(queue_id);
CREATE INDEX IF NOT EXISTS idx_queue_customers_status ON queue_customers(status);
CREATE INDEX IF NOT EXISTS idx_queue_analytics_queue_id ON queue_analytics(queue_id);
CREATE INDEX IF NOT EXISTS idx_business_members_business_id ON business_members(business_id);
CREATE INDEX IF NOT EXISTS idx_business_members_user_id ON business_members(user_id);