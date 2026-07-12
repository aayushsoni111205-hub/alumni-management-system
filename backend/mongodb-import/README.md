Import these files directly into MongoDB collections:

- `users.json` -> `users`
- `studentProfiles.json` -> `studentprofiles`
- `alumniProfiles.json` -> `alumniprofiles`
- `stories.json` -> `stories`

Shared login password for every imported user:

- `Password123!`

Dataset size:

- `users.json` contains 400 users total.
- `studentProfiles.json` contains 200 student records.
- `alumniProfiles.json` contains 200 alumni records.

Notes:

- Import `users.json` first.
- Then import the profile/story files so `userId` references point to existing users.
- All alumni users are already approved, so they can log in immediately.
