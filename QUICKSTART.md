# Quick Start Guide - Campus Event Portal

Get the Campus Event Portal running in 5 minutes.

## Prerequisites
- Node.js 18+ installed
- Supabase account (free tier works great)

## 1. Clone and Install (1 min)

```bash
# Install dependencies
pnpm install
```

## 2. Setup Supabase (2 min)

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Go to Project Settings → API
3. Copy `Project URL` and `anon public key`

## 3. Configure Environment (1 min)

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/auth/callback
```

## 4. Start Development Server (1 min)

```bash
pnpm dev
```

Visit [http://localhost:3000](http://localhost:3000)

## What to Try

### As a Student
1. Click **Sign Up** on landing page
2. Fill in your details and create account
3. Confirm email in inbox
4. Login with your credentials
5. Browse events at `/events`
6. Register for an event
7. View your QR code for check-in

### As an Admin
1. Create a test admin user in Supabase dashboard
2. Go to `auth.users` table and set `raw_user_meta_data` to `{"is_admin": true}`
3. Login with admin account
4. Create events at `/admin/events/create`
5. Scan QR codes at `/admin/events/[id]/attendance`

## Troubleshooting

### "Module not found" errors?
Run: `pnpm install`

### Page shows login but can't login?
1. Check `.env.local` has correct credentials
2. Verify email confirmation in Supabase

### Styles look broken?
Run: `pnpm build` then `pnpm dev`

## Next Steps

- Customize branding in `/app/page.tsx`
- Add more event categories in database schema
- Configure email notifications
- Set up Vercel Blob for images
- Deploy to Vercel

## Need Help?

1. Check the full [README.md](./README.md)
2. Review code comments in key files
3. Check Supabase documentation
4. Check Next.js documentation

## File Structure Walkthrough

- `/app/page.tsx` - Landing page
- `/app/auth/` - Login/signup pages
- `/app/events/` - Student event browsing
- `/app/dashboard/` - Student dashboard
- `/app/admin/` - Admin pages
- `/lib/supabase/` - Supabase setup
- `/middleware.ts` - Route protection

---

Happy building! 🚀
