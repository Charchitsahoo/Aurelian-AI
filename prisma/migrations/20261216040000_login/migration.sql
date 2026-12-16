CREATE TABLE "login" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userAgent" TEXT,

    CONSTRAINT "login_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "login_userId_createdAt_idx" ON "login"("userId", "createdAt");
CREATE INDEX "login_createdAt_idx" ON "login"("createdAt");

ALTER TABLE "login" ADD CONSTRAINT "login_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Sessions that still exist are the only record of earlier sign-ins.
INSERT INTO "login" ("id", "userId", "createdAt", "userAgent")
SELECT "id", "userId", "createdAt", "userAgent" FROM "session";
