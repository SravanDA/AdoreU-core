# **AdoreU Design System & Component Architecture v1**

Status: Draft

Depends On:

* Product Constitution v1  
* Design Constitution v1  
* Global Navigation Architecture v1

Purpose:

Define the reusable design system, component architecture, visual tokens, interaction patterns, and UI foundation of AdoreU.

This document governs:

* Design Tokens  
* Color System  
* Typography  
* Layout System  
* Component Library  
* Reusable UI Architecture  
* Interaction Patterns

This document is the source of truth for all future UI implementation.

---

# **Core Philosophy**

AdoreU is built from reusable primitives.

Not screens.

Not pages.

Not modules.

---

Every screen should be assembled from:

Reusable Components

↓

Reusable Patterns

↓

Reusable Layouts

↓

Reusable Experiences

---

# **Design Inspirations**

Primary Inspirations

Apple

Linear

Raycast

Arc

Cred

---

Not Inspired By

Fresha

Zenoti

Mindbody

Salesforce

Hubspot

ERP Systems

---

# **Visual Personality**

Luxury

Calm

Focused

Premium

Modern

Confident

Minimal

---

Never

Corporate

Busy

Colorful

Noisy

Playful

Enterprise

---

# **Design Token System**

Every visual decision must originate from tokens.

---

No hardcoded values.

---

No arbitrary spacing.

---

No random colors.

---

Everything comes from design tokens.

---

# **Color System**

## **Primary Surface**

Background

\#111315

---

Purpose

Primary canvas

---

## **Secondary Surface**

\#292C2D

---

Purpose

Cards

Panels

Containers

Modals

---

## **Primary Text**

\#FFFFFF

---

Purpose

Headings

Primary Content

---

## **Secondary Text**

\#676767

---

Purpose

Supporting Content

Metadata

Descriptions

---

# **Accent System**

The uploaded palette becomes the official AdoreU accent system.

---

Mint

\#CFDDDB

---

Lavender

\#E4CDED

---

Sky

\#C2DBE9

---

Rose

\#F1C8D0

---

Periwinkle

\#C9CAEF

---

# **Accent Usage Rules**

Accent colors are not branding.

Accent colors are categorization.

---

Example

Appointment Cards

Sky

---

Membership

Lavender

---

Relationship

Rose

---

Resources

Mint

---

Insights

Periwinkle

---

Accent colors should remain subtle.

Never saturated.

---

# **Color Density Rule**

90%

Neutral

---

10%

Accent

---

This creates the calm AdoreU feel.

---

# **Typography System**

Primary Typeface

Inter

---

Fallback

System Sans

---

Typography hierarchy creates structure.

Not color.

---

# **Typography Scale**

Display

Page Titles

---

Heading

Section Titles

---

Body

Primary Content

---

Caption

Supporting Content

---

Micro

Metadata

---

Maximum

5 typography levels.

---

# **Spacing System**

Use 8-point grid.

---

Spacing Tokens

4

8

16

24

32

48

64

---

No arbitrary spacing values.

---

# **Radius System**

Small

8px

---

Medium

12px

---

Large

16px

---

XL

24px

---

No sharp corners.

---

No excessive rounding.

---

# **Shadow Philosophy**

Subtle depth.

---

No heavy shadows.

---

No neumorphism.

---

Depth should feel Apple-like.

---

# **Layout Architecture**

Every screen uses:

Shell

↓

Page

↓

Sections

↓

Cards

↓

Content

---

Consistent everywhere.

---

# **Application Shell**

Contains

Navigation

Global Search

User Context

Workspace Context

---

Shell remains stable.

---

Content changes.

---

# **Navigation Component**

Reusable

---

Contains

Primary Navigation

Workspace Context

User Context

---

Maximum

5 Primary Items

---

Today

Schedule

Relationships

Business

Workspace

---

Never exceed.

---

# **Global Search Component**

Always available.

---

Cmd \+ K

Ctrl \+ K

---

Appears identical across the platform.

---

Search becomes a platform component.

---

# **Card Architecture**

Cards are the primary building block.

---

Every card must answer:

Why do I exist?

---

# **Card Types**

Insight Card

Metric Card

Action Card

Appointment Card

Customer Card

Health Card

Opportunity Card

Resource Card

---

All built from same foundation.

---

# **Appointment Card**

Core Schedule Component.

---

Displays

Customer

Service

Time

Status

Optional Badges

---

Must remain glanceable.

---

Maximum

3-second comprehension.

---

# **Health Card**

Used by

Business Health

Relationship Health

---

Contains

Status

Reason

Supporting Context

---

Never only a score.

---

# **Opportunity Card**

Used by

Today

Business

Relationships

---

Contains

Opportunity

Value

Reason

Action

---

Must always provide action.

---

# **Action Components**

Primary Action

---

Single dominant action.

---

Example

Book Appointment

---

Secondary Action

---

Supporting actions.

---

Example

Message

Call

View

---

Maximum

One primary action per section.

---

# **Form System**

Forms should feel lightweight.

---

Principles

Minimal Fields

Progressive Disclosure

Natural Flow

---

Required Fields First

Optional Fields Later

---

# **Modal Philosophy**

Use modals sparingly.

---

If the user needs extended interaction:

Use dedicated pages.

---

# **Table Philosophy**

Avoid tables where possible.

---

Prefer:

Cards

Timelines

Lists

Grouped Information

---

Tables reserved for:

Inventory

Transactions

Exports

---

# **Timeline Component**

Reusable Component.

---

Used In

Relationship Timeline

Customer History

Audit Logs

Activity Streams

---

Must be shared.

---

# **Avatar Component**

Shared across:

Customers

Staff

Users

---

One avatar component.

---

# **Status System**

Shared status component.

---

Examples

Healthy

At Risk

Completed

Pending

Active

Inactive

---

Never custom per screen.

---

# **Empty State Component**

Reusable.

---

Every empty state contains:

Context

Explanation

Action

---

Never empty screens.

---

# **Notification Component**

Consistent across platform.

---

Non-invasive.

---

Notifications should feel calm.

---

# **Motion System**

Purpose

Orientation

Feedback

Continuity

---

Animation Duration

Fast

---

No decorative animations.

---

Motion should be nearly invisible.

---

# **Component Architecture**

Every component follows:

Primitive

↓

Composite

↓

Feature Component

↓

Screen

---

Example

Button

↓

Action Card

↓

Today's Priority Card

↓

Owner Today

---

This creates consistency.

---

# **Development Rule**

No screen-specific components unless absolutely required.

---

Always ask:

Can an existing component solve this?

---

If yes

Reuse.

---

If no

Create a reusable version.

---

# **Design System Packages**

Future Structure

/ui

---

tokens

---

primitives

---

layouts

---

forms

---

cards

---

navigation

---

feedback

---

search

---

scheduling

---

This becomes the shared design package.

---

# **Quality Test**

Before building any new component:

Can an existing component be reused?

---

Can it be generalized?

---

Can it become part of the design system?

---

If yes

Do that first.

---

# **Design System Test**

A new screen should be buildable using:

80–90% existing components.

---

Visual consistency should emerge naturally.

---

Developers should assemble experiences.

Not invent interfaces.

---

If a developer can build most of AdoreU by composing reusable building blocks,

the design system has succeeded.

