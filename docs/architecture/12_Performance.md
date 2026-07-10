# AdoreU Technical Architecture: Performance

## Known & Potential Bottlenecks

### 1. Database & ORM
- **Heavy Queries**: The `appointment.repository.ts` likely contains massive `include` blocks to fetch an appointment, its services, modifiers, staff, and customer details. 
- **N+1 Risks**: Deeply nested Prisma queries can sometimes result in inefficient SQL generation.
- **Solution**: The use of specialized, read-only repositories (e.g., `today-appointment.repository.ts`) suggests the team is actively mitigating this by writing lean, targeted queries for high-traffic dashboards.

### 2. Frontend Rendering
- **Calendar Matrix**: Rendering a multi-day, multi-staff calendar grid is DOM-heavy. 
- **Drag and Drop**: `@dnd-kit` is highly optimized, but complex state recalculations during a drag event could drop frames if the appointment objects are deeply nested.
- **Animations**: Heavy use of `framer-motion` and `tw-animate-css`. Ensure these are hardware-accelerated (`transform`/`opacity`) to prevent layout thrashing.

### 3. State Management & Hydration
- React Query aggressively caches data. However, if the query keys are not sufficiently granular, a single appointment update might invalidate the *entire* calendar query, causing a massive re-fetch and re-render.
- **Hydration**: The `page.html` file in the root directory (43KB) hints at potentially large initial HTML payloads if Server Components are rendering massive lists before hydration.

### 4. Background Processing
- The presence of `bullmq` and `worker.ts` is excellent for performance, offloading heavy intelligence processing and email sending off the main Next.js thread.

### Recommendations
1. **Memoization**: Ensure `React.memo` is used on individual calendar slot components to prevent the entire grid from re-rendering when one slot changes.
2. **Code Splitting**: Dynamically import (`next/dynamic`) heavy components like charting libraries or complex dialogs that are not immediately visible.
