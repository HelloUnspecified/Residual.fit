---
title: Close the residual (and Recalibrate)
description: How Close the residual re-sizes the meals ahead when the day drifts, what you can change in the review before you apply it, and when to use Recalibrate.
lead: When what you ate doesn’t match the plan, Close the residual re-sizes the meals you haven’t eaten so the day lands back inside your ranges. It keeps the same foods, changes their amounts, and shows you every change before anything is saved.
order: 1
updated: 23 December 2026
since: "1.0"
---

## What it does

The gap between where the day was planned to land and where it will land now is the residual. Close the residual closes it with the meals still ahead. Meals you've logged stay as logged: what you ate is what you ate. Only the meals you haven't eaten change, and only their amounts.

The math is deterministic. The same day gives the same answer every time, and there is no AI in this step. Claude or Apple Intelligence may have written your plan, but the re-size is the solver alone.

![Residual's Today screen. The number in the ring, 1,288 of 2,100 kcal, is amber. The sentence under the ring reads Calories over 200. Two meals ahead can absorb it. Lunch is logged at 799 kcal with a chip reading Off plan, plus 212 kcal. The button at the bottom reads Close the Residual, Re-size the 2 meals ahead.](shot:03a-drift "Lunch ran 212 kcal over. The sentence under the ring says what that does to the day, and the button at the bottom becomes Close the Residual.")

## Close the residual, step by step

1. Log what you actually ate. Change only the foods that differed; the plan stays beside it.
2. On Today, read the sentence under the ring. When the day won't land, it names what's off and by how much, and the button at the bottom becomes **Close the Residual**, with how many meals it will re-size. It's amber, or red when the meals ahead can't fully recover.
3. Tap **Close the Residual**. The review opens. At the top is where the day lands with these changes; below it, each meal ahead with every food it would re-size, from the planned amount to the new one.
4. Tap a food to set its amount. A slider shows the planned and suggested amounts, or a stepper for a food in servings. A button under it, such as **Keep 180 g** or **Use 165 g**, puts back the planned amount or takes the suggested one. The rest re-sizes around your choice.
5. Tap **Apply**, which says how many meals it re-sizes. Nothing changes until you do. **Cancel** leaves the day as it was; if you've changed something in the review, it asks first.

> [!NOTE] A day in range is left alone
>
> If every target already sits inside its range, Residual doesn't re-size anything behind you. When you keep or set an amount in the review and the day lands with it, what you applied is the plan from then on.

## How far it goes

Close the residual brings every target into range, then gets each one as close to its number as it can. Targets land in the order on `More → Daily targets`, and a target set to **Floats** comes last. Each portion stays between about half and double its plan, and new amounts snap to your portion rounding; a food measured in servings moves a whole serving at a time. [How calories, portions and re-sizing are worked out](/help/reference/how-the-numbers-work/) has every rule the solver keeps to.

When the meals ahead can't land the day inside those limits, Today says so: “Dinner alone can't fully recover.” Close the residual still gets as close as it can. [When the day can't land](/help/closing-the-residual/when-the-day-cant-land/) covers the ways out.

## Read where it lands

Each target has a bar at the top of the review. The shaded part is its range, the line in the middle is the target, the open dot is where the day was landing, and the solid dot is where it lands with these changes. "under" or "over" shows only at the end a target lands past.

## Add a food in the review

Under each meal in the review, **Add a Food** tries a food in that meal to see where the day lands with it.

- **Choose a Food** opens food search.
- **Suggest from My Pantry** lists up to three in-stock pantry foods that land the day closest, closest first, leaving out anything on your [Foods to avoid](/help/your-food/foods-to-avoid/). If none helps, it says “Nothing in your pantry lands the day closer than it lands now.”

An added food is sized with the rest. Tap it to change its amount or skip it before you apply.

## Remove or swap a food

Sometimes the food is the problem, not its amount. Under a meal in the review, tap **Remove or Swap a Food** and pick one. Or tap the food itself, then **Remove** or **Swap…**.

- **Remove** takes it off the plan, and the rest is sized without it. Tap the food and **Put It Back** to undo that.
- **Swap…** opens food search to pick what goes in its place.

## Recalibrate

Recalibrate is for a day that already lands in range but could land closer. It's in the `•••` menu at the bottom of Today, and you can use it whenever a meal you haven't logged has food to re-size.

It opens the same review, titled Recalibrate. Each food stays near the amount it has now, so the changes are small. Right after you close the residual there's often nothing left to gain. Apply them and the new amounts become your plan.

On a day that's off, Recalibrate closes the residual instead. When the meals can't land any closer, it says “Nothing to change: this is as close as these meals can get.”
