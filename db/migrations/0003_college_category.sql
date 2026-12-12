-- Data: kategori baru 'college' (kolomnya varchar, tidak ada perubahan skema).
UPDATE "portfolios" SET "category" = 'college' WHERE "slug" IN ('jymz', 'bakerman', 'khatsphere', 'nourishify');
