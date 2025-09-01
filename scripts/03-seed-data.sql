-- Adding comprehensive sample data for testing the expense app
-- Sample Users (these would normally be created through Supabase Auth)
-- For testing purposes, we'll insert directly into the users table
INSERT INTO users (id, name, email, avatar_url) VALUES
  ('user1-uuid-here', 'Alice Johnson', 'alice@example.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice'),
  ('user2-uuid-here', 'Bob Smith', 'bob@example.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob'),
  ('user3-uuid-here', 'Charlie Brown', 'charlie@example.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie'),
  ('user4-uuid-here', 'Diana Prince', 'diana@example.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Diana'),
  ('user5-uuid-here', 'Eve Wilson', 'eve@example.com', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Eve');

-- Sample Groups
INSERT INTO groups (id, name, description, created_by) VALUES
  ('group1-uuid', 'Weekend Trip to Cabin', 'Our annual weekend getaway to the mountains', 'user1-uuid-here'),
  ('group2-uuid', 'Roommate Expenses', 'Shared apartment costs and utilities', 'user2-uuid-here'),
  ('group3-uuid', 'Office Lunch Group', 'Weekly team lunches and coffee runs', 'user3-uuid-here'),
  ('group4-uuid', 'Birthday Party Planning', 'Organizing surprise party for Sarah', 'user4-uuid-here');

-- Group Members
INSERT INTO group_members (group_id, user_id) VALUES
  -- Weekend Trip group
  ('group1-uuid', 'user1-uuid-here'),
  ('group1-uuid', 'user2-uuid-here'),
  ('group1-uuid', 'user3-uuid-here'),
  ('group1-uuid', 'user4-uuid-here'),
  
  -- Roommate group
  ('group2-uuid', 'user2-uuid-here'),
  ('group2-uuid', 'user5-uuid-here'),
  
  -- Office Lunch group
  ('group3-uuid', 'user1-uuid-here'),
  ('group3-uuid', 'user3-uuid-here'),
  ('group3-uuid', 'user4-uuid-here'),
  ('group3-uuid', 'user5-uuid-here'),
  
  -- Birthday Party group
  ('group4-uuid', 'user1-uuid-here'),
  ('group4-uuid', 'user2-uuid-here'),
  ('group4-uuid', 'user4-uuid-here');

-- Sample Expenses
INSERT INTO expenses (id, group_id, title, amount, paid_by, created_at) VALUES
  -- Weekend Trip expenses
  ('exp1-uuid', 'group1-uuid', 'Cabin Rental', 320.00, 'user1-uuid-here', '2024-01-15 10:00:00'),
  ('exp2-uuid', 'group1-uuid', 'Groceries for Weekend', 85.50, 'user2-uuid-here', '2024-01-15 14:30:00'),
  ('exp3-uuid', 'group1-uuid', 'Gas for Trip', 45.00, 'user3-uuid-here', '2024-01-15 16:00:00'),
  ('exp4-uuid', 'group1-uuid', 'Dinner at Restaurant', 120.00, 'user4-uuid-here', '2024-01-16 19:00:00'),
  
  -- Roommate expenses
  ('exp5-uuid', 'group2-uuid', 'Electricity Bill', 95.00, 'user2-uuid-here', '2024-01-10 09:00:00'),
  ('exp6-uuid', 'group2-uuid', 'Internet Bill', 60.00, 'user5-uuid-here', '2024-01-12 11:00:00'),
  ('exp7-uuid', 'group2-uuid', 'Cleaning Supplies', 25.75, 'user2-uuid-here', '2024-01-14 15:30:00'),
  
  -- Office Lunch expenses
  ('exp8-uuid', 'group3-uuid', 'Pizza Friday', 48.00, 'user3-uuid-here', '2024-01-12 12:00:00'),
  ('exp9-uuid', 'group3-uuid', 'Coffee Run', 16.50, 'user1-uuid-here', '2024-01-13 10:15:00'),
  ('exp10-uuid', 'group3-uuid', 'Team Lunch', 72.00, 'user4-uuid-here', '2024-01-14 13:00:00'),
  
  -- Birthday Party expenses
  ('exp11-uuid', 'group4-uuid', 'Decorations', 35.00, 'user4-uuid-here', '2024-01-08 16:00:00'),
  ('exp12-uuid', 'group4-uuid', 'Birthday Cake', 45.00, 'user1-uuid-here', '2024-01-09 14:00:00'),
  ('exp13-uuid', 'group4-uuid', 'Party Venue', 150.00, 'user2-uuid-here', '2024-01-10 10:00:00');

-- Expense Participants (who participated in each expense)
INSERT INTO expense_participants (expense_id, user_id, share_amount) VALUES
  -- Cabin Rental - split among all 4 people
  ('exp1-uuid', 'user1-uuid-here', 80.00),
  ('exp1-uuid', 'user2-uuid-here', 80.00),
  ('exp1-uuid', 'user3-uuid-here', 80.00),
  ('exp1-uuid', 'user4-uuid-here', 80.00),
  
  -- Groceries - split among all 4 people
  ('exp2-uuid', 'user1-uuid-here', 21.38),
  ('exp2-uuid', 'user2-uuid-here', 21.38),
  ('exp2-uuid', 'user3-uuid-here', 21.38),
  ('exp2-uuid', 'user4-uuid-here', 21.36),
  
  -- Gas - split among all 4 people
  ('exp3-uuid', 'user1-uuid-here', 11.25),
  ('exp3-uuid', 'user2-uuid-here', 11.25),
  ('exp3-uuid', 'user3-uuid-here', 11.25),
  ('exp3-uuid', 'user4-uuid-here', 11.25),
  
  -- Restaurant dinner - only 3 people went
  ('exp4-uuid', 'user1-uuid-here', 40.00),
  ('exp4-uuid', 'user2-uuid-here', 40.00),
  ('exp4-uuid', 'user4-uuid-here', 40.00),
  
  -- Electricity - split between roommates
  ('exp5-uuid', 'user2-uuid-here', 47.50),
  ('exp5-uuid', 'user5-uuid-here', 47.50),
  
  -- Internet - split between roommates
  ('exp6-uuid', 'user2-uuid-here', 30.00),
  ('exp6-uuid', 'user5-uuid-here', 30.00),
  
  -- Cleaning supplies - split between roommates
  ('exp7-uuid', 'user2-uuid-here', 12.88),
  ('exp7-uuid', 'user5-uuid-here', 12.87),
  
  -- Pizza Friday - split among all office lunch members
  ('exp8-uuid', 'user1-uuid-here', 12.00),
  ('exp8-uuid', 'user3-uuid-here', 12.00),
  ('exp8-uuid', 'user4-uuid-here', 12.00),
  ('exp8-uuid', 'user5-uuid-here', 12.00),
  
  -- Coffee run - only 3 people wanted coffee
  ('exp9-uuid', 'user1-uuid-here', 5.50),
  ('exp9-uuid', 'user3-uuid-here', 5.50),
  ('exp9-uuid', 'user5-uuid-here', 5.50),
  
  -- Team lunch - split among all office lunch members
  ('exp10-uuid', 'user1-uuid-here', 18.00),
  ('exp10-uuid', 'user3-uuid-here', 18.00),
  ('exp10-uuid', 'user4-uuid-here', 18.00),
  ('exp10-uuid', 'user5-uuid-here', 18.00),
  
  -- Decorations - split among party planners
  ('exp11-uuid', 'user1-uuid-here', 11.67),
  ('exp11-uuid', 'user2-uuid-here', 11.67),
  ('exp11-uuid', 'user4-uuid-here', 11.66),
  
  -- Birthday cake - split among party planners
  ('exp12-uuid', 'user1-uuid-here', 15.00),
  ('exp12-uuid', 'user2-uuid-here', 15.00),
  ('exp12-uuid', 'user4-uuid-here', 15.00),
  
  -- Party venue - split among party planners
  ('exp13-uuid', 'user1-uuid-here', 50.00),
  ('exp13-uuid', 'user2-uuid-here', 50.00),
  ('exp13-uuid', 'user4-uuid-here', 50.00);
