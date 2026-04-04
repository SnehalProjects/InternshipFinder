-- Mock internship data for InternIQ
INSERT INTO internships (title, company, role, mode, location, description, required_skills, stipend, duration, apply_url, source)
VALUES 
('AI Research Intern', 'OpenMind Labs', 'Machine Learning Engineer', 'remote', NULL, 'Work with large language models and neural networks.', ARRAY['Python', 'PyTorch', 'Next.js'], '$2000/mo', '6 months', 'https://example.com/apply1', 'mock'),
('Frontend Developer Intern', 'GlassUI Studios', 'Creative Developer', 'hybrid', 'San Francisco, CA', 'Build stunning glassmorphic interfaces with React and Tailwind.', ARRAY['React', 'Tailwind', 'Framer Motion'], '$1500/mo', '3 months', 'https://example.com/apply2', 'mock'),
('Data Analyst Intern', 'Insight Flow', 'Data Scientist', 'on-site', 'Bangalore, India', 'Analyze market trends and user behavior using Python.', ARRAY['Python', 'Pandas', 'SQL'], '$500/mo', '4 months', 'https://example.com/apply3', 'mock');
