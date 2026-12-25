# Supplier & Contractor Directory
1. Firebase Console: Add project, kemudian tambah Web app. Salin config ke js/firebase-config.js.
2. Authentication > Sign-in method: aktifkan Email/Password. Users > Add user. Untuk username `ali`, isi email `ali@scd.local` (huruf kecil). Semasa login, taip `ali` sahaja. Reset kata laluan: padam dan cipta semula pengguna, kemudian kemas kini UID dalam collection `users`.
3. Firestore Database > Create database.
4. Firestore > Rules: tampal isi firestore.rules > Publish.
5. Firestore > Data: collection `users`, Document ID = UID pengguna, field `role` = admin | purchasing | viewer. Tanpa rekod ini pengguna tiada akses.
6. GitHub: buat repository, upload semua fail (kekalkan folder).
7. Settings > Pages > Deploy from branch > main / root.
8. Firebase Authentication > Settings > Authorized domains: tambah USERNAME.github.io.
9. Pasang: Chrome > Install app. iPhone Safari > Share > Add to Home Screen.
