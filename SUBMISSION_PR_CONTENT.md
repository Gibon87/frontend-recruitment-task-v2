## Summary

This PR addresses several critical bugs in the `ProductConfigurator` component identified during the triage process, focusing on the upcoming TechStyle demo. Key fixes include a price calculation race condition, a terminal crash during option manipulation, and incorrect quantity discount thresholds.

### Tickets Addressed

- [x] CFG-142: Price shows wrong value after rapid option changes
- [ ] CFG-143: App becomes sluggish after extended use
- [ ] CFG-144: Remove the "Quick Add" feature (Deprioritized for Sales/TechStyle requirements)
- [x] CFG-145: Improve Quick Add feature with keyboard shortcut
- [ ] CFG-146: "Last saved" timestamp shows wrong time
- [ ] CFG-147: Share link broken for some configurations
- [x] CFG-148: Crash when deselecting "Include Packaging"
- [ ] CFG-149: Add loading indicator during price calculation
- [ ] CFG-150: Fix the CSS alignment on the color picker
- [x] CFG-151: Error messages are too technical
- [ ] CFG-152: Accessibility - Can't navigate with keyboard only
- [ ] CFG-153: Implement "Compare Configurations" feature
- [x] CFG-154: Quantity discount not applying correctly
- [ ] CFG-155: Add mode support
- [x] CFG-156: Console warnings about missing keys in lists
- [ ] CFG-157: Discard unsaved changes confirmation

## Changes Made

- **Price Calculation (CFG-142)**: Implemented an `isCancelled` flag in `usePriceCalculation` to ignore results from stale asynchronous requests.
- **Dependency Crash (CFG-148)**: Added immediate state filtering in `handleOptionChange` when an option dependency is broken. Added defensive null-checks in React rendering.
- **Discount Logic (CFG-154)**: Adjusted `QUANTITY_DISCOUNT_TIERS` comparison from `>` to `>=` to ensure the discount applies starting exactly at 50 units.
- **UX/DX (CFG-151, CFG-156)**: Added a user-friendly error message mapping and fixed missing React list keys.
- **Feature (CFG-145)**: Added `Ctrl+Enter` / `Meta+Enter` shortcut for Quick Add as requested by TechStyle.

## How to Test

1. **Race Condition**: Open the configurator and rapidly change options (e.g., Size -> Color -> Material). Verify the final price always matches the final selections.
2. **Crash Fix**: Select "Premium Material", check "Include Packaging", select "Gift Wrap", then uncheck "Include Packaging". Verify the app no longer crashes and "Gift Wrap" is automatically deselected.
3. **Discount**: Set quantity to 50. Verify the 10% volume discount is applied.
4. **Build**: Run `npm run build` to ensure no lint/type regression.

## Priority Decisions

Fixed blockers/critical bugs first (CFG-148, CFG-142). Followed by bugs directly affecting pricing accuracy (CFG-154). prioritized TechStyle's specific requests (CFG-145) to ensure a successful demo.

## Questions / Blockers

- Conflict between CFG-144 (Remove Quick Add) and CFG-145 (Improve Quick Add for TechStyle). Decided to follow the Sales/Customer Success lead for the key demo.

## Checklist

- [x] I have tested my changes locally
- [x] I have completed the SUBMISSION_TEMPLATE.md
- [x] I have not introduced new TypeScript errors
- [x] I have considered edge cases

---

**Time spent:** **3.5** hours (approximate)
