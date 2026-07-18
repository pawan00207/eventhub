# Campus Event Portal

A modern, production-ready college event management platform built with Next.js 16, Supabase, and TypeScript. Discover, register, and manage campus events with real-time notifications, QR code attendance tracking, and comprehensive admin dashboards.

## Features

### Student Features
- **Event Discovery**: Browse and search events by category, date, and availability
- **One-Click Registration**: Easy event registration with automatic seat management
- **Personal Dashboard**: Track upcoming/past events and registration history
- **QR Code Management**: Generate, view, and print QR codes for attendance verification
- **Real-time Notifications**: Get instant alerts for event updates and confirmations
- **Event Details**: Comprehensive event information including venue, time, organizers, and capacity

### Admin Features
- **Event Management**: Create, edit, publish, and archive events
- **Analytics Dashboard**: Track registrations, attendance trends, and event performance
- **Attendance Tracking**: Real-time QR code scanner with check-in statistics
- **Seat Management**: Automatic capacity management and availability updates
- **Event Categories**: Organize events by type (Tech, Sports, Cultural, Academic, etc.)
- **User Management**: View registrations and student details

### Technical Features
- **Authentication**: Secure email/password authentication with Supabase Auth
- **Role-Based Access Control**: Student and Admin roles with route protection
- **Row Level Security**: Database-level security policies for data privacy
- **Responsive Design**: Mobile-first design supporting all device sizes
- **Dark Mode Support**: Full dark mode support throughout the app
- **Real-time Data**: Live seat availability and event updates

## Tech Stack

- **Frontend**: Next.js 16, React 19.2, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui components
- **Database**: Supabase PostgreSQL with RLS policies
- **Authentication**: Supabase Auth with email/password
- **State Management**: SWR for client-side data fetching
- **Forms**: React Hook Form with Zod validation
- **Charting**: Recharts for analytics visualizations
- **QR Codes**: qrcode.react for QR code generation
- **Notifications**: Sonner for toast notifications
- **Icons**: Lucide React

## Project Structure

```
app/
├── page.tsx                    # Landing page
├── layout.tsx                  # Root layout with auth setup
├── auth/
│   ├── login/page.tsx         # Login page
│   ├── sign-up/page.tsx       # Registration page
│   ├── sign-up-success/page.tsx
│   ├── error/page.tsx
│   └── callback/route.ts       # Supabase auth callback
├── events/
│   ├── page.tsx               # Events listing
│   ├── [id]/page.tsx          # Event details
│   └── [id]/qr/page.tsx       # Student QR code view
├── dashboard/
│   └── page.tsx               # Student dashboard
└── admin/
    ├── dashboard/page.tsx     # Admin analytics dashboard
    ├── events/
    │   ├── page.tsx           # Admin event list
    │   ├── create/page.tsx    # Create event form
    │   └── [id]/
    │       └── attendance/page.tsx  # QR code scanner
lib/
├── auth.ts                    # Auth utilities
├── db.ts                      # Database functions
├── supabase/
│   ├── client.ts             # Browser Supabase client
│   ├── server.ts             # Server Supabase client
│   └── proxy.ts              # Middleware proxy
components/
└── ui/                        # shadcn/ui components
middleware.ts                  # Route protection middleware
prisma/
└── schema.prisma             # Database schema
```

## Database Schema

### Core Tables
- **users**: User accounts with roles (STUDENT/ADMIN)
- **events**: Event details with capacity and status
- **registrations**: User event registrations with QR codes
- **announcements**: Campus announcements and updates
- **notifications**: User notifications

### Key Features
- Primary key relationships with CASCADE delete
- Unique constraints on user-event registrations
- Status enums (DRAFT, PUBLISHED, ARCHIVED)
- Automatic timestamps (created_at, updated_at)
- Performance indexes on frequently queried columns

## Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Vercel Blob (optional, for file uploads)
BLOB_READ_WRITE_TOKEN=your_blob_token

# Development
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/auth/callback
```

## Getting Started

### Prerequisites
- Node.js 18+
- pnpm (or npm/yarn)
- Supabase account

### Installation

1. Clone and install dependencies:
```bash
pnpm install
```

2. Set up environment variables:
```bash
cp .env.example .env.local
# Edit .env.local with your Supabase credentials
```

3. Start the development server:
```bash
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## User Flows

### Student Flow
1. Land on homepage → Click "Sign Up"
2. Create account with email, department, year
3. Browse events on `/events`
4. Click event to view details
5. Register for event (seats reserved)
6. View QR code at `/events/[id]/qr`
7. Check attendance status on dashboard

### Admin Flow
1. Login with admin account
2. Access `/admin/dashboard` for analytics
3. Create events at `/admin/events/create`
4. View registrations at `/admin/events`
5. Scan QR codes at `/admin/events/[id]/attendance`
6. Track real-time check-ins

## API Routes

### Authentication
- `POST /api/auth/signin` - Login
- `POST /api/auth/signup` - Register
- `GET /auth/callback` - OAuth callback

### Events
- `GET /api/events` - List events
- `GET /api/events/[id]` - Event details
- `POST /api/events` - Create event (admin)
- `PUT /api/events/[id]` - Update event (admin)

### Registrations
- `POST /api/registrations` - Register for event
- `GET /api/registrations` - User's registrations
- `DELETE /api/registrations/[id]` - Cancel registration

## Key Implementation Details

### Route Protection
Protected routes automatically redirect unauthenticated users to login:
- `/dashboard` - Student dashboard
- `/events` - Event browsing (after landing)
- `/admin/*` - Admin pages

### Database Functions
- `decrement_event_seats()` - Reduce available seats
- `increment_event_seats()` - Increase available seats
- Automatic cascade deletes for data consistency

### RLS Policies
- Students can only view their own registrations
- Admins can manage all events and registrations
- Published events visible to all authenticated users
- Announcements visible to all users

## Deployment

### Vercel
1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy automatically on push

```bash
# Manual deployment
vercel deploy --prod
```

### Custom Server
```bash
pnpm run build
pnpm start
```

## Security

- **Authentication**: Supabase Auth with secure session management
- **Database**: Row Level Security (RLS) policies enforce access control
- **Password**: Hashed with bcrypt
- **Session Tokens**: Secure, HttpOnly cookies
- **CORS**: Configured for Supabase domain
- **Input Validation**: Zod schema validation on all inputs

## Performance Optimizations

- Server-side rendering (SSR) for SEO
- Image optimization with Next.js Image component
- CSS minification with Tailwind CSS
- Database indexes for common queries
- Efficient RLS policies to minimize database load

## Development

### Adding New Components
```bash
pnpm dlx shadcn@latest add [component-name]
```

### Database Migrations
Add migrations to `prisma/migrations/` and run:
```bash
pnpm db:push
```

### Type Safety
All TypeScript types auto-generated from Supabase schema:
```bash
pnpm db:types
```

## Troubleshooting

### Authentication Issues
- Clear browser cookies and cache
- Verify SUPABASE_URL and ANON_KEY are correct
- Check Supabase project is in correct region

### Database Connection
- Verify Supabase connection string in .env.local
- Check RLS policies are enabled
- Ensure database migrations have run

### Route Protection Not Working
- Verify middleware.ts is configured correctly
- Check cookie name matches Supabase settings
- Ensure session is properly stored

## Contributing

1. Create feature branch: `git checkout -b feature/amazing-feature`
2. Commit changes: `git commit -m 'Add amazing feature'`
3. Push to branch: `git push origin feature/amazing-feature`
4. Open Pull Request

## License

This project is licensed under the MIT License - see LICENSE file for details.

## Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review Supabase and Next.js docs

## Roadmap

- Email notification system
- Event recommendations algorithm
- Ical/calendar integration
- Event feedback and ratings
- Advanced analytics exports
- Mobile app (React Native)
- Social media sharing
- Waitlist management

---

Built with ❤️ for college communities. Made with v0 and Next.js.
