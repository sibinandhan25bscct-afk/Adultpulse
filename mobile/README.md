# AdultPulse Mobile

Expo React Native app for Android and iOS, written in TypeScript.

## Structure

- `src/components` - reusable UI components
- `src/navigation` - React Navigation configuration
- `src/screens` - application screens
- `src/services` - external service clients
- `src/config` - environment and runtime configuration
- `src/theme` - colors, typography, spacing, radius, shadows, and shared styles
- `assets` - application icons and images

## Design system

The UI uses shared tokens and reusable components:

- `AppButton` for primary and secondary actions
- `AppInput` for labeled, hinted, and error states
- `AppCard` for grouped content
- `ScreenHeader` for consistent page headings
- `LoadingState` for accessible loading feedback

Use the tokens and components rather than hard-coded colors or spacing.

## Startup flow

The app displays an animated splash screen while checking the persisted
Supabase session. Authenticated users resume in the dashboard. Users without a
valid session receive a first-run welcome and onboarding flow covering attendance,
literacy learning, progress monitoring, and notifications. Onboarding completion
is stored locally, so returning users go directly to registration or sign-in.

## Registration

Registration validates full name, email, password length, and password
confirmation. Learner and trainer roles are available during public signup.
Administrator access must be assigned in Supabase and is never selectable by a
public registrant.

The `supabase/migrations` SQL creates the `profiles` table, auth trigger,
role constraints, and row-level security policies. Apply the migration to the
Supabase project before enabling registration.

## Authentication

Email login uses Supabase Auth with persisted sessions, input validation,
password visibility controls, and clear error feedback. Logout clears the
Supabase session and returns the user to authentication. Dashboard content is
selected from the secure profile role: administrator, trainer, or learner.

## Learner management

Administrators and trainers can add, view, edit, search, and filter learner
profiles. Learner records are stored in Supabase and protected by row-level
security; learner users can only read their matching learner record.

## Trainer management

Administrator accounts can add, view, update, and deactivate trainer assignments.
Each assignment stores centre, learner responsibilities, assigned learner IDs,
and active/inactive status. The trainer assignment table is protected by
admin-only row-level security.

## Attendance management

Authorized trainers and administrators can mark learner attendance by session
and date. Records are stored in Supabase, and a unique learner/session/date
constraint prevents duplicates. Learners can read their own attendance records.

## Real-time attendance

Authorized devices subscribe to Supabase Realtime attendance changes and
refresh the selected session. Connection interruptions are surfaced with safe
automatic retry/re-subscription, while the unique database key prevents
duplicate learner/session/date records.

## Attendance history

Authorized administrators and trainers can filter attendance history by date,
learner, centre, trainer, and status. The history view displays record totals,
present/absent totals, and present percentage from Supabase records.

## Literacy assessment

Authorized trainers and administrators can record reading, writing, and basic-
skills scores with an assessment date and notes. Previous learner assessments
are loaded from Supabase and learners can read their own results.

## Learning progress

Learners can view progress from authorized assessment scores and activity
records. Progress indicators show latest assessment scores, overall average,
activity completion rate, and recent activity.

## Goals and achievements

Trainers can create learner goals and initial milestones. Learners can update
goal progress, complete milestones, and unlock achievements at 100% progress.
Goal and milestone access is protected by role-aware Supabase row-level security.

## Notifications

Role-based attendance, activity, and learning update notifications are stored
in Supabase. Users can view their own notifications and mark unread items as
read. Staff can create notifications subject to role-based RLS.

## Learner profile

Learners can view their personal details, recent attendance, and attendance
summary. They may update only their name and phone number; email, status,
ownership, and other restricted fields remain protected by Supabase RLS.

## Reports and analysis

Authorized administrators and trainers can filter attendance, learner progress,
and centre performance reports by period, centre, and learner. Report charts
show attendance, assessment, and activity completion percentages from Supabase.

## PDF reports

Authorized staff can preview, download, or share filtered PDF reports containing
attendance, learner, centre, assessment, and activity summaries. PDF generation
uses only the authorized filtered records and includes a confidentiality notice.

## Android APK

The internal preview profile builds an installable APK for Android testing:

```powershell
npx eas build --platform android --profile preview
```

The APK is distributed through Expo EAS. Install it only on the intended testing
device, and verify the app icon, permissions, splash, authentication, and core
navigation before production release.

EAS preview build: https://expo.dev/accounts/sibinandhan07/projects/adultpulse/builds/c9e2204a-95dc-457e-9d1b-b0404fd44244

The APK was built successfully and downloaded locally. Independent phone
installation and runtime testing must be completed on the tester's Android
device before production release.

## Learning activities

Trainers can assign reading, writing, vocabulary, and numeracy activities.
Learners can complete assigned work and submit a 0–100 score. Supabase RLS
keeps staff assignment access separate from learner completion access.

## Learning centre management

Administrators can create, edit, and view learning centres, including centre
address and trainer/learner assignment IDs. Centre records are stored in
Supabase and protected by admin-only row-level security.

## Role-based dashboards

The root navigator loads the authenticated user's profile and only renders the
matching administrator, trainer, or learner dashboard. Administrator live
statistics subscribe to profile changes through Supabase Realtime. The database
row-level security policies remain the final permission boundary.

## Setup

```powershell
npm install
Copy-Item .env.example .env
npm run typecheck
npm start
```

Set `EXPO_PUBLIC_SUPABASE_URL` and
`EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env`. The publishable key is intended
for client-side use; never use or commit a Supabase service-role/secret key.

For projects using Supabase publishable keys, set:

```text
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-public-key
```

Use the project URL only (not the `/rest/v1/` URL). Restart Expo after changing
`.env`. The app accepts the publishable key and the legacy
`EXPO_PUBLIC_SUPABASE_ANON_KEY` name as a compatibility fallback.

To test locally:

```powershell
npx expo start -c
npm run typecheck
npx expo export --platform android --output-dir dist/android
```

Supabase Auth settings should be reachable from the configured project. Database
tables must exist before app features work; apply the SQL migrations in
`supabase/migrations` to the target project.

## Validation

```powershell
npm run check
npx expo export --platform android --output-dir dist/android
npm run android
```
