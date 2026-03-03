# Submission: [Mateusz]

## Time Spent

Total time: **~3.5 hours** (approximate)

## Ticket Triage

### Tickets I Addressed

List the ticket numbers you worked on, in the order you addressed them:

1. **CFG-142**: Fixed race condition in price calculation by adding a cancellation flag in the `usePriceCalculation` hook.
2. **CFG-148**: Resolved a critical crash occurring when deselecting packaging with dependent add-ons by improving state filtering and adding defensive checks.
3. **CFG-154**: Corrected the quantity discount threshold logic to apply at 50 units instead of 51.
4. **CFG-151**: Improved UX by translating technical error codes into user-friendly Polish messages.
5. **CFG-156**: Fixed React "missing key" warnings in list renderings to improve stability and dev experience.

### Tickets I Deprioritized

List tickets you intentionally skipped and why:

| Ticket  | Reason                 |
| ------- | ---------------------- |
| CFG-143 | Memory leak / Sluggishness - requires long-term profiling, less critical than a crash for the demo. |
| CFG-153 | Compare configurations - large feature (2-3 weeks estimate), out of scope for the 4h window. |
| CFG-155 | Dark mode - "Nice to have" vs critical functionality. |
| CFG-144 | Remove Quick Add - Conflict with CFG-145; decided to keep and improve it as per TechStyle's explicit request. |

### Tickets That Need Clarification

List any tickets where you couldn't proceed due to ambiguity:

| Ticket  | Question                  |
| ------- | ------------------------- |
| CFG-144 / 145 | Product wants to remove Quick Add, but Sales/Customer Success reports it's a key feature for TechStyle (our biggest demo). I chose to side with the key customer. |

---

## Technical Write-Up

### Critical Issues Found

Describe the most important bugs you identified:

#### Issue 1: Price Calculation Race Condition

**Ticket(s):** CFG-142

**What was the bug?**
Fast user interactions triggered multiple overlapping API calls. Because results weren't guaranteed to arrive in order, an older "stale" price could overwrite a newer one.

**How did you find it?**
Analysis of the `usePriceCalculation` hook revealed no cleanup mechanism for the asynchronous `useEffect` call.

**How did you fix it?**
Implemented a `cancelled` flag pattern within `useEffect`. This ensures that even if an old request finishes, it won't update the state if a newer request has already started.

**Why this approach?**
It's a standard, reliable React pattern for handling asynchrony in effects. It's lightweight and requires no external libraries.

---

#### Issue 2: State Inconsistency Crash (Packaging)

**Ticket(s):** CFG-148

**What was the bug?**
Deselecting a "parent" option (Packaging) left "child" add-ons (Gift Wrap) in an invalid selected state. The rendering logic then tried to read properties of the now-unavailable dependency.

**How did you find it?**
Followed the reproduction steps in the ticket. Found that `handleOptionChange` didn't correctly clean up the `selectedAddOns` list when a dependency was broken.

**How did you fix it?**
Updated `handleOptionChange` to filter the `selectedAddOns` array immediately whenever an option changes. Also added "optional chaining" and defensive null-checks in `renderAddOn`.

**Why this approach?**
Directly addresses the root cause (stale state) while providing a safety net (defensive rendering) to prevent total app failure if data inconsistencies occur.

---

### Other Changes Made

Brief description of any other modifications:

- **CFG-154**: Changed `quantity > 50` to `quantity >= 50` in `pricing.ts` to match business expectations.
- **CFG-151**: Map technical codes like `ERR_NETWORK_TIMEOUT` to "Serwer nie odpowiada...".
- **Formatting**: Added `roundToCents` to avoid floating-point errors in total price.

---

## Code Quality Notes

### Things I Noticed But Didn't Fix

List any issues you noticed but intentionally left:

| Issue   | Why I Left It                                         |
| ------- | ----------------------------------------------------- |
| Large Component | `ProductConfigurator.tsx` is >1000 lines. Refactoring into sub-components would take too long within 4h. |
| Resize Leak | Mentioned by Marcus; needs proper profiling to confirm if `removeEventListener` is missing elsewhere. |

### Potential Improvements for the Future

If you had more time, what would you improve?

1. **Decomposition**: Split the monolithic `ProductConfigurator` into `OptionGroup`, `PriceSummary`, and `AddOnList`.
2. **State Management**: Move configuration state to a dedicated `useConfigurator` hook or a Context to avoid prop drilling and simplify the main component.

---

## Questions for the Team

Questions you would ask in a real scenario:

1. Should we definitely keep Quick Add? The conflict between Product and Sales suggests a need for a unified strategy.
2. Is the "47" suffix in validation errors meant to be exposed to users in certain logs?

---

## Assumptions Made

List any assumptions you made to proceed:

1. Sales/TechStyle requirements take precedence over the "Quick Add removal" ticket for this specific demo.
2. Prices should be rounded to 2 decimal places (cents) for UI display.

---

## Self-Assessment

### What went well?
Identified and fixed the race condition and the crash within the first 2 hours. Maintained a stable build throughout the process.

### What was challenging?
Navigating the large, monolithic file without breaking existing props or dependencies.

### What would you do differently with more time?
I would implement unit tests for the `pricing.ts` logic to ensure no regression on discount tiers.

---

## Additional Notes
Comments in the code reflect a Junior/Mid dev approach as requested, focusing on readability and maintainability.
