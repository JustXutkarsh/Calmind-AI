/*
  # Create Vision Board Table

  1. New Tables
    - `vision_board`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to profiles)
      - `goal_text` (text, the vision/goal/affirmation)
      - `time_tag` (text, 'soon', 'this_year', 'long_term')
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `vision_board` table
    - Add policy for authenticated users to manage their own visions
*/

CREATE TABLE IF NOT EXISTS vision_board (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  goal_text text NOT NULL,
  time_tag text NOT NULL DEFAULT 'soon',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT vision_board_time_tag_check CHECK (time_tag IN ('soon', 'this_year', 'long_term'))
);

ALTER TABLE vision_board ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own visions"
  ON vision_board
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Add foreign key constraint
ALTER TABLE vision_board 
ADD CONSTRAINT vision_board_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;

-- Add updated_at trigger
CREATE TRIGGER vision_board_updated_at
  BEFORE UPDATE ON vision_board
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();