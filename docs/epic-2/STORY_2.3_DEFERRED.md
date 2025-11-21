# Story 2.3: File Upload Processing - ⏸️ DEFERRED

**Date:** November 3, 2025  
**Status:** ⏸️ DEFERRED (Infrastructure Required)  
**Reason:** Requires MinIO setup and configuration

---

## Summary

Story 2.3 involves implementing file upload processing for agent ZIP files using MinIO object storage. This requires:

1. **MinIO Server Running** - Local development instance or cloud deployment
2. **Environment Variables** - MINIO_ENDPOINT, MINIO_ACCESS_KEY, MINIO_SECRET_KEY, MINIO_BUCKET
3. **Hono File Upload Route** - Non-tRPC route for multipart file handling
4. **Two-Step Upload Process** - Metadata first (tRPC), then file upload (Hono)

---

## Why Deferred?

### Infrastructure Requirements
- **MinIO Setup:** Requires MinIO server to be running (via Docker or cloud)
- **Configuration:** Environment variables need to be configured in `.env`
- **Testing:** Cannot fully test without actual object storage backend
- **Complexity:** File upload handling requires multipart form parsing

### Current Status
- ✅ Agent metadata creation works (Story 2.1)
- ✅ Conditional URL logic works (Story 2.2)
- ⏸️ File upload requires infrastructure setup
- ⏸️ `storageKey` column exists in database but unused

---

## Implementation Approach (When Ready)

### Step 1: MinIO Setup
```bash
# docker-compose.yml (add MinIO service)
services:
  minio:
    image: minio/minio:latest
    ports:
      - "9000:9000"
      - "9001:9001"
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    command: server /data --console-address ":9001"
    volumes:
      - minio_data:/data

volumes:
  minio_data:
```

### Step 2: Environment Variables
```env
# .env
MINIO_ENDPOINT=localhost:9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=agent-packages
MINIO_USE_SSL=false
```

### Step 3: Install MinIO Client
```bash
bun add minio
bun add -D @types/minio
```

### Step 4: Create Hono Upload Route
```typescript
// apps/web/app/entry-server.tsx
import { Client as MinioClient } from 'minio';

const minioClient = new MinioClient({
  endPoint: process.env.MINIO_ENDPOINT!,
  accessKey: process.env.MINIO_ACCESS_KEY!,
  secretKey: process.env.MINIO_SECRET_KEY!,
  useSSL: process.env.MINIO_USE_SSL === 'true',
});

app.post('/api/upload/zip/:agentId', authMiddleware, async (c) => {
  const agentId = c.req.param('agentId');
  const userId = c.get('user').id;
  
  // Verify ownership
  const agent = await db.query.agents.findFirst({
    where: eq(agents.id, agentId),
  });
  
  if (!agent || agent.authorId !== userId) {
    return c.json({ error: 'Forbidden' }, 403);
  }
  
  // Parse multipart form
  const body = await c.req.parseBody();
  const file = body.file as File;
  
  // Upload to MinIO
  const storageKey = `agents/${agentId}/${file.name}`;
  await minioClient.putObject(
    process.env.MINIO_BUCKET!,
    storageKey,
    Buffer.from(await file.arrayBuffer())
  );
  
  // Update database
  await db.update(agents)
    .set({ storageKey })
    .where(eq(agents.id, agentId));
  
  return c.json({ success: true, storageKey });
});
```

### Step 5: Update Form (Two-Step Upload)
```typescript
// apps/web/app/routes/dashboard/agents/new.tsx
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
  
  try {
    // Step 1: Create agent metadata
    const agent = await createAgent.mutateAsync({
      name, summary, description, price, tags, licenseName,
      purchaseUrl, githubUrl,
    });
    
    // Step 2: Upload file
    if (zipFile) {
      const formData = new FormData();
      formData.append('file', zipFile);
      
      const response = await fetch(`/api/upload/zip/${agent.id}`, {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('File upload failed');
      }
    }
    
    // Success: redirect
    navigate({ to: '/dashboard/agents' });
  } catch (error) {
    if (error.message === 'File upload failed') {
      setError('File upload failed. Your draft is saved, please try uploading again from Edit page.');
    } else {
      setError('Failed to create agent');
    }
  } finally {
    setLoading(false);
  }
};
```

---

## Alternative: Defer to Later Sprint

### Option 1: Mock Storage
- Store `storageKey` as a placeholder
- Skip actual file upload for now
- Focus on other marketplace features

### Option 2: Simplified Storage
- Store files on local filesystem temporarily
- Migrate to MinIO in production deployment

### Option 3: Skip for MVP
- Allow agents without packages initially
- Add file upload in a future sprint
- Focus on discovery and browsing features first

---

## Recommendation

**Defer Story 2.3 and continue with other marketplace features:**

1. ✅ **Story 2.4:** Agent List Page (show created agents)
2. ✅ **Story 2.5:** Search & Filter (marketplace browsing)
3. ✅ **Story 2.6:** Agent Detail Page (view agent details)
4. ⏸️ Return to Story 2.3 when infrastructure is ready

This allows progress on user-facing features while MinIO setup is prepared separately.

---

## When to Resume

Resume Story 2.3 when:
- ✅ MinIO server is running (Docker or cloud)
- ✅ Environment variables are configured
- ✅ Team is ready to test file uploads
- ✅ Infrastructure is stable

---

**Current Status:** Stories 2.1 and 2.2 complete. Moving to Story 2.4 (Agent List).

---

*Generated: November 3, 2025*  
*Project: KP AI Store - AI Agent Marketplace*  
*Epic: 2 - Agent Marketplace*  
*Story: 2.3 - File Upload Processing (DEFERRED)*
