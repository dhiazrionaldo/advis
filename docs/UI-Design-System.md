# ADVIS UI Design System - Modern Dark Theme

## 🎨 Color Palette (Inspired by Premium Analytics Platforms)

### Primary Colors
- **Background**: `#070605` (Ultra dark navy)
- **Foreground**: `#f8f8f6` (Off-white)
- **Card**: `#141210` (Dark gray)
- **Border**: `#1f1d1b` (Subtle border)

### Accent Colors
- **Primary/Accent**: `#0099ff` (Cyan blue) - Main interactive color
- **Success**: `#00d084` (Emerald green) - For positive actions
- **Warning**: `#ffb900` (Amber yellow) - For alerts
- **Destructive**: `#ff4444` (Red) - For deletions

### Semantic Colors
- **Muted**: `#666666` (For disabled/secondary text)
- **Muted Foreground**: `#999999` (For helper text)

## 🎯 Design Principles

### 1. **Minimalist Approach**
- Clean, uncluttered layouts
- Generous whitespace (padding)
- Subtle borders instead of heavy shadows
- Backdrop blur for modern feel
- Modern enterprise application design

### 2. **Hierarchy & Contrast**
- Clear visual hierarchy with proper font weights
- Color accents for important actions
- Subtle gradients for depth

### 3. **Responsive Design**
- Mobile-first approach
- Flexible grid layouts (1-4 columns)
- Touch-friendly button sizing (min 44px height)
- Responsive typography scaling

### 4. **Micro-interactions**
- Smooth transitions (300ms default)
- Hover effects on interactive elements
- Loading states with animations
- Toast-style notifications

## 📐 Component Styling

### Cards
```css
/* Base card styling */
- Border: 1px solid border/50 (semi-transparent)
- Background: card color with backdrop blur
- Hover: Border opacity increases, shadow appears
- Transition: 300ms ease-in-out
- Rounded corners: 0.625rem (10px)
```

### Buttons
```css
/* Primary Button */
- Background: accent color (cyan)
- Text: white
- Padding: 12px 24px (lg) / 10px 16px (default)
- Rounded: 0.625rem
- Hover: Brightness increase, shadow

/* Outline Button */
- Border: 1px solid border
- Background: transparent
- Hover: Background accent/10, border brightens

/* Ghost Button */
- No background/border initially
- Hover: Background muted/50
```

### Input Fields
```css
- Border: 1px solid input
- Background: background with slight elevation
- Focus: Ring 2px with accent color
- Transition: 300ms ease
- Placeholder: muted-foreground color
```

### Stat Cards (Dashboard)
```css
- Icon background: accent/10 (10% opacity)
- Icon color: accent (matching theme)
- Value: Large, bold typography
- Description: muted-foreground, small text
- Hover: Card lifts with shadow
```

## 🎬 Animations & Transitions

### Standard Transitions
- **Duration**: 300ms
- **Easing**: ease-in-out
- **Properties**: color, background, border, shadow

### Loading States
- **Spinner**: Rotating animation with accent color
- **Pulse**: Gentle pulsing for cards while loading
- **Fade**: Smooth opacity transitions

### Page Transitions
- **Slide In**: Content slides from bottom (10px offset)
- **Fade In**: Content fades in with opacity transition

## 📱 Responsive Breakpoints

```tailwind
- Mobile: < 640px (1 column)
- Tablet: 640px - 1024px (2 columns)
- Desktop: > 1024px (4 columns for stats)
```

### Layout Adjustments
- **Sidebar**: Fixed on desktop, collapsible on mobile
- **Padding**: 2rem (32px) on desktop, 1rem (16px) on mobile
- **Gap**: 1.5rem (24px) between grid items
- **Max Width**: Unlimited (full viewport)

## 🔤 Typography

### Font Stack
- **Primary Font**: Geist Sans (modern, clean)
- **Monospace**: Geist Mono (for code/data)

### Text Sizes
```
- Page Title (h1): 2.25rem (36px), bold, tracking-tight
- Section Title (h2): 1.5rem (24px), semibold
- Card Title: 1.25rem (20px), semibold
- Body: 1rem (16px), regular
- Small: 0.875rem (14px), regular
- Tiny: 0.75rem (12px), regular
```

## 🎨 Sidebar Styling

### Navigation Items
```css
- Default: text-muted-foreground, hover:bg-muted/50
- Active: bg-accent/10, text-accent, border accent/20
- Indicator: Dot on right side when active
- Icon: Lucide React icons (20px)
```

### Logo Section
```css
- Icon background: accent/10, border accent/20
- Logo text: text-xl, bold, tracking-tight
- Subtitle: text-xs, muted-foreground
```

## 🎪 Form Styling

### Form Fields
```css
- Label: Small, medium weight, foreground color
- Input: Full width, 40px height, centered text
- Helper text: Muted-foreground, 12px
- Error: Red border, error text below
- Success: Green checkmark on right
```

### Layout
```css
- Field spacing: 16px vertical gap
- Form section: 24px gap between sections
- Button group: Flex with 8px gap
```

## 🔔 Alert/Notification Styling

### Alert Variants
```css
/* Destructive (Error) */
- Border: border-destructive/50
- Background: destructive/5
- Icon: destructive color
- Text: destructive color

/* Success */
- Border: green-500/50
- Background: green-950/20
- Icon: green-600
- Text: green-700 (dark mode)

/* Warning */
- Border: yellow-500/50
- Background: yellow-950/20
- Icon: yellow-600
- Text: yellow-700

/* Default */
- Border: border
- Background: background
- Icon: foreground
- Text: foreground
```

## 🎯 Usage Guidelines

### When to Use Each Color
- **Accent (Cyan)**: Primary CTAs, active states, links
- **Success (Green)**: Confirmations, positive confirmations, completed actions
- **Warning (Amber)**: Cautions, attention needed, expiring soon
- **Destructive (Red)**: Danger actions, errors, deletions

### Spacing Standards
- **Extra Small**: 4px (borders, small gaps)
- **Small**: 8px (icon gaps, tight spacing)
- **Medium**: 16px (default field height, form gaps)
- **Large**: 24px (section gaps, card content)
- **Extra Large**: 32px (page padding)
- **XXL**: 48px (main layout margins)

### Shadow Usage
- **Subtle**: Used on hover states only
- **Medium**: Used for elevated cards
- **Heavy**: Avoided (too dramatic)
- **Color**: Accent color at 5% opacity for consistency

## 🔄 State Management

### Hover States
```css
- Buttons: Opacity increase 10%, shadow appears
- Cards: Border brightens, shadow appears
- Links: Underline appears, color slight shift
```

### Active States
```css
- Navigation: Background accent/10, text accent
- Buttons: Background darkens, pressed effect
- Inputs: Ring appears with accent color
```

### Disabled States
```css
- Opacity: 50%
- Cursor: not-allowed
- No hover effects
```

### Loading States
```css
- Button: Shows spinner, text changes to "Loading..."
- Card: Pulse animation on background
- Input: Disabled, cursor: default
```

## 📊 Dashboard-Specific Styling

### Stat Cards
- Icon: 20px, colored background
- Value: 24px, bold, primary text
- Label: 14px, semibold, secondary text
- Description: 12px, muted text

### Data Tables
- Header: Bold, muted-foreground, uppercase small
- Rows: Hover bg-muted/5
- Borders: Subtle bottom border per row
- Zebra: No alternating backgrounds (too cluttered)

### Charts/Graphs
- Use accent color as primary
- Success green for positive
- Warning amber for caution
- Destructive red for negative

## ♿ Accessibility

### Color Contrast
- All text: Minimum WCAG AA (4.5:1 ratio)
- Interactive elements: Clear focus states
- Border colors: Sufficient contrast

### Keyboard Navigation
- Tab order: Logical flow left-to-right, top-to-bottom
- Focus indicators: Visible ring 2px accent
- Buttons: Min 44px touch target

### Screen Readers
- Icons: Alt text or aria-labels
- Form labels: Associated with inputs
- Status messages: role="alert" for notifications

## 🚀 Implementation Checklist

- [x] Color theme variables defined
- [x] Card component styling updated
- [x] Button variants created
- [x] Input styling applied
- [x] Sidebar navigation designed
- [x] Dashboard layout structured
- [x] Responsive breakpoints configured
- [ ] Upload page redesigned
- [ ] Reports page redesigned
- [ ] Animations polished
- [ ] Accessibility audit complete
- [ ] Browser testing done
