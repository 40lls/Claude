-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "clientName" TEXT NOT NULL,
    "clientEmail" TEXT NOT NULL,
    "clientPhone" TEXT,
    "address" TEXT,
    "notes" TEXT,
    "stage" TEXT NOT NULL DEFAULT 'LEAD',
    "token" TEXT NOT NULL,
    "photos" TEXT NOT NULL DEFAULT '[]',
    "appointmentAt" DATETIME,
    "estimateNotes" TEXT,
    "stripeSessionId" TEXT,
    "depositPaidAt" DATETIME,
    "depositAmountCents" INTEGER
);

-- CreateTable
CREATE TABLE "EstimateOption" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL DEFAULT 'general',
    "minCents" INTEGER NOT NULL DEFAULT 0,
    "maxCents" INTEGER NOT NULL DEFAULT 0,
    "defaultOn" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "EstimateOption_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Quote" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lineItems" TEXT NOT NULL DEFAULT '[]',
    "totalCents" INTEGER NOT NULL,
    "depositCents" INTEGER NOT NULL,
    "scope" TEXT,
    "materials" TEXT,
    "timeline" TEXT,
    "terms" TEXT,
    "acceptedAt" DATETIME,
    "acceptedBy" TEXT,
    CONSTRAINT "Quote_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Project_token_key" ON "Project"("token");

-- CreateIndex
CREATE UNIQUE INDEX "Quote_projectId_key" ON "Quote"("projectId");
