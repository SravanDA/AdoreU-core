# APEX-03: Mental Models & Experience Architecture

**Classification:** Canonical Source of Truth — Cognitive & Experience Foundation  
**Target Audience:** Product Managers, UX Designers, Engineers, AI Engineers  
**Scope:** How people think, perceive, and navigate — the cognitive architecture beneath every AdoreU screen  
**Prerequisites:** APEX-01 — Philosophy & First Principles | APEX-02 — Understanding the Hospitality Business

---

## Executive Summary

Every software failure is ultimately a failure of mental model alignment. When users feel confused, lost, or frustrated — when they click the wrong thing, search in the wrong place, or give up entirely — it is because the software's internal model does not match how the human actually thinks about the problem.

AdoreU serves people with five radically different contexts, five different time horizons, five different definitions of "urgent," and five different cognitive frameworks. The owner thinks in quarters. The receptionist thinks in the next five minutes. The stylist thinks in the next service. The manager thinks in today. The guest thinks in anticipation and memory.

No single screen design can serve all five simultaneously. Understanding the distinct mental models of each actor is the foundational design discipline that prevents every category of UX failure.

This document is the cognitive architecture of AdoreU. Every navigation decision, information hierarchy, AI presentation, and interaction pattern must trace back to the mental models defined here.

---

## Chapter 1: What Mental Models Are

### Definition

A mental model is the internal representation a person has of how something works. It is not the technical reality — it is the person's belief about the reality. Software that matches the user's mental model feels natural, effortless, and invisible. Software that contradicts the user's mental model creates confusion, error, and abandonment.

The most important insight about mental models in hospitality software: **the person's mental model is their business reality, not the software's data model**.

An owner does not think: "I need to query the AppointmentEntity where status = 'completed' and filter by ServiceCategory = 'colour' and aggregate by StaffId." They think: "Which stylists had a strong colour day yesterday?"

Software must speak the language of the thought, not the language of the database.

### The Four Layers of Mental Models in AdoreU

**Business mental models** — How owners and managers understand their business as a system. Revenue flows, team performance, guest relationships, operational health.

**Operational mental models** — How reception and floor managers understand the current moment. Who is here, what is happening, what is next, what is wrong.

**Craft mental models** — How professionals understand their work. The service in progress, the guest's needs, the formula and technique, the before and after.

**Hospitality mental models** — How guests understand their relationship with the business. Their history, their preferences, the quality of their experience.

**AI mental models** — How every actor understands the AI's role. What it knows, why it is recommending something, how much to trust it, how to correct it.

### Why Mental Model Misalignment Destroys Software

When software doesn't match mental models, users experience:

**Disorientation:** "Where am I? Where is that thing I was just looking at?"

**Translation overhead:** The user must constantly translate between their mental representation and the software's representation. This is cognitively exhausting.

**Error amplification:** When confused, users make mistakes. In a fast-paced salon environment, mistakes have real operational consequences — wrong appointments, incorrect charges, missed guest needs.

**Trust erosion:** Users who frequently feel confused or make errors begin to distrust the software. They create workarounds (paper notes, personal spreadsheets, WhatsApp groups) that fragment the system.

**Abandonment:** The worst outcome. A salon running on paper notes and personal memory is more resilient than one running on software nobody actually uses.

---

## Chapter 2: The Five Primary Mental Models

### Mental Model 1: "Running My Business" — The Owner's World

**Time horizon:** Past 30 days, next 90 days, this year vs. last year.

**Primary question:** "Is the business healthy and where is it going?"

**Information hierarchy (owner's mind):**
1. Revenue health (Am I making more or less than expected?)
2. Client health (Are my clients coming back?)
3. Team health (Is my team performing?)
4. Operational health (Is the business running smoothly?)
5. Future signals (What should I be doing differently?)

**What the owner never thinks about:** Individual appointments, specific service details, inventory counts. These are operational details. The owner wants synthesized intelligence, not raw data.

**Critical insight:** Owners who are still technically active (still take clients) experience a violent context switch between their craft mental model ("serving this guest") and their owner mental model ("running this business"). Software must support this switch gracefully, never forcing both modes simultaneously.

**What this means for AdoreU:**
- The Today page for an owner starts with the business brief, not the schedule
- Signals and opportunities are always visible, not buried
- KPIs show trends, not just point-in-time values
- AI presents prepared actions that match the owner's vocabulary and decision framework
- Reports answer business questions, not data questions

---

### Mental Model 2: "Running Today" — The Manager/Reception World

**Time horizon:** Next 15 minutes. The current hour. Today.

**Primary question:** "What is happening right now and what do I need to do next?"

**Information hierarchy (reception's mind):**
1. Current arrivals and status (Who is here? Who is waiting? Who is late?)
2. Next 30 minutes (What appointments are coming? Is anything about to go wrong?)
3. Exceptions requiring immediate action (No-show alerts, schedule overruns, walk-ins)
4. Guest context (Who is this person? What do they need? What is their history?)
5. Communication needed (Who needs to be notified? What needs to be coordinated?)

**What reception never thinks about:** Monthly revenue trends, annual retention rates, strategic decisions. These are invisible during the operational window.

**Critical insight:** Reception operates in a state of continuous partial attention. They cannot deep-dive into any single thing for more than 30 seconds before another demand arrives. Every piece of information must be surfaced exactly when needed and must be comprehensible in under 3 seconds.

**What this means for AdoreU:**
- The reception view is a live operational dashboard, not a scheduling tool
- Guest check-in is one tap from any screen
- Every arriving guest triggers an automatic context card
- Walk-in availability is always visible without navigation
- Alerts are graded by urgency (immediate, watch, informational)

---

### Mental Model 3: "Serving This Guest" — The Professional's World

**Time horizon:** The current service (30 minutes to 4 hours). Today's schedule.

**Primary question:** "How do I deliver the best possible service to the person in my chair right now?"

**Information hierarchy (professional's mind):**
1. This guest's history and preferences (What have we done before? What did they love? What do they want today?)
2. Current service parameters (Formula, technique, timing, specific requests)
3. Guest conversation (Life events, upcoming occasions, preferences mentioned)
4. Post-service recommendations (Products, care instructions, rebooking)
5. Next guest preparation (Who is after this one? What will they need?)

**What professionals never think about during a service:** Business metrics, other guests' appointments, marketing. They are in a craft flow state.

**Critical insight:** The professional's primary tool is their hands and their conversation — not their phone or tablet. Software intrusions during a service break flow state, which is catastrophic for service quality and the guest experience. All information must be available before and after service, not during.

**What this means for AdoreU:**
- Guest profiles are reviewed before the service, not during
- Formula and history are accessible with one tap, displayed clearly
- Post-service documentation is captured in seconds, not minutes
- Rebooking suggestion is automatic, requiring only a time selection
- The professional view emphasizes today's schedule at a glance

---

### Mental Model 4: "Keeping Everything Running" — The Operations Manager's World

**Time horizon:** Today. This week. Staff performance over the past month.

**Primary question:** "Is everything under control and what needs my attention?"

**Information hierarchy (manager's mind):**
1. Current operational state (Is anything going wrong right now?)
2. Staff performance (Who needs support? Who is excelling?)
3. Guest experience quality (Are guests satisfied? Are there complaints?)
4. Inventory and resources (Is everything stocked? Are rooms ready?)
5. Financial close (Is today's cash reconciled? Are discounts authorized?)

**What this means for AdoreU:**
- Manager views show operational health at a glance
- Staff performance is visible without generating reports
- Exception queue shows items requiring approval or decision
- Schedule conflicts and overruns are flagged immediately
- End-of-day checklist ensures nothing is missed

---

### Mental Model 5: "My Experience" — The Guest's World

**Time horizon:** The upcoming appointment. The last visit experience. Their ongoing relationship with the business.

**Primary question:** "Will this be worth my time, money, and trust?"

**Information hierarchy (guest's mind):**
1. Recognition (Do they know who I am? Do they remember me?)
2. Expectation management (Will I get what I came for? How long will it take?)
3. Quality signals (Is this place capable? Are they professional?)
4. Personal connection (Do they care about me as a person, not just a transaction?)
5. Follow-through (Did they do what they promised? Will they remember next time?)

**What this means for AdoreU:**
- Every guest-facing communication is warm, personal, and specific
- Confirmation messages reference the specific service and professional
- Reminders are helpful, not administrative
- Post-visit follow-ups are genuine, not automated-feeling
- The digital experience matches the premium quality of the physical experience

---

## Chapter 3: Time Mental Models

### The Time Horizon Matrix

Different roles experience radically different "now":

| Role | Immediate Now | Near Future | Horizon |
|------|--------------|-------------|---------|
| Owner | Today's revenue so far | This week's bookings | This quarter's trajectory |
| Manager | This appointment | Next 2 hours | Today + this week |
| Reception | This guest | Next 30 minutes | Today |
| Professional | This service | This guest's session | Today's schedule |
| Guest | Waiting time | The appointment | Post-service |

### Why Time Mismatch Destroys UX

The most common UX error in hospitality software: showing all users the same temporal view. A reception interface that prominently shows monthly revenue graphs is cognitively offensive. A professional interface that shows multi-location performance metrics is noise. A manager interface that defaults to the 90-day view creates friction.

AdoreU must serve the right time horizon to the right person by default, while making other time horizons accessible when needed.

**Rule:** Default views must match the temporal mental model of the role. Secondary time horizons are accessible but not prominent.

---

## Chapter 4: Decision Mental Models

### How Owners Make Decisions

Owner decisions are typically:
- **High stakes, low frequency:** Hiring, pricing changes, new service categories, expansion
- **Medium stakes, medium frequency:** Marketing campaigns, staff scheduling changes, inventory investment
- **Low stakes, high frequency:** Responding to specific client situations, daily operational decisions

For high-stakes decisions, owners need complete context, multiple time horizons of data, trend information, and ideally a recommendation with reasoning.

For medium-stakes decisions, owners need relevant data surfaced proactively — they should not have to go looking.

For low-stakes decisions, owners need the decision to either be made automatically (if within defined parameters) or to be presented as a simple approval.

**AdoreU's role:** Eliminate low-stakes decision burden entirely. Surface medium-stakes decisions as prepared actions. Support high-stakes decisions with comprehensive, well-organized intelligence.

### How Managers Make Decisions

Manager decisions are:
- **Time-pressured:** Usually need resolution within minutes
- **Contextual:** The right answer depends on the current situation
- **Interpersonal:** Often involve managing guest or staff expectations

**AdoreU's role:** Surface the relevant context immediately. Present options when there are decisions to make. Log the decision for accountability.

### How Professionals Make Decisions

Professional decisions during service are:
- **Craft-based:** Informed by training, experience, and observation
- **Relationship-based:** Guided by knowledge of this specific guest
- **Time-sensitive:** Cannot pause the service for extended consideration

**AdoreU's role:** Pre-load all relevant guest context before the service. Capture decisions (formula choices, product recommendations) after the service with minimal friction.

---

## Chapter 5: Attention Architecture

### The Cognitive Load Equation

Cognitive load = Intrinsic complexity + Extraneous complexity

**Intrinsic complexity** is unavoidable. Running a salon is genuinely complex. Managing 8 staff, 60 appointments, 200 active clients, and financial operations is inherently demanding.

**Extraneous complexity** is what software adds unnecessarily. Navigation that requires thinking. Information that requires interpretation. Processes that require steps not justified by the outcome. Interfaces that require learning instead of intuition.

AdoreU's design mandate: **Eliminate every unit of extraneous complexity. Never add to intrinsic complexity. Design to support intrinsic complexity gracefully.**

### The Attention Hierarchy

In any given moment, every user has:

**Foreground attention** — The single thing they are actively doing. This deserves the primary visual hierarchy.

**Background monitoring** — Things they are aware of but not actively managing. This deserves persistent, non-intrusive indicators.

**Peripheral awareness** — Things they might need to know about. This deserves ambient, glanceable signals.

**Emergency interruption** — Things that require immediate action. This deserves clear, prioritized alerts.

Software that puts background monitoring information in the foreground, or emergency interruptions in the periphery, breaks attention architecture. Both failure modes are extremely common in hospitality software.

**Example of attention hierarchy failure:** A calendar interface that shows individual appointment details prominently when the user is in the middle of checking in a guest. The foreground task is the check-in; everything else should be background or peripheral.

**Example of attention hierarchy success:** A persistent status bar showing appointment state (5 running, 2 waiting, 1 overdue) that can be glanced at in half a second without breaking the current task.

### The 3-Second Rule

Any information that a role needs to act on during high-tempo operations must be comprehensible in under 3 seconds.

- Current schedule state: **1 second**
- Guest identity and appointment context: **2 seconds**
- Which appointments are running late: **1 second**
- Available walk-in capacity: **2 seconds**

If comprehension requires more than 3 seconds, the information is displayed incorrectly.

---

## Chapter 6: Information Hierarchy

### The AdoreU Information Hierarchy

Every screen in AdoreU follows a strict information hierarchy:

```
Level 1: Signal
What requires immediate attention or action?
(Always visible, always fresh, never stale)

Level 2: Context
What is happening right now that I need to understand?
(Relevant to the current task, updated in real-time)

Level 3: Evidence
What data supports the signal or context?
(Available on demand, not pushed)

Level 4: Decision
What should I do about this?
(Presented as options when action is required)

Level 5: Action
Execute the decision.
(Minimum friction, maximum speed)
```

### Anti-Pattern: Data Before Signal

The most common failure in hospitality software: showing raw data (tables of numbers, long lists, detailed reports) when the user needs signals.

A table showing 47 appointment records is data. A signal saying "3 guests have been waiting more than 10 minutes" is actionable. The data should be available as evidence when the signal is acted on. The signal should be what the user sees first.

### Information Density by Role

**Owner:** Low density, high signal. Clear headlines, trend indicators, AI-surfaced insights. One page should answer: "Is the business healthy today?"

**Manager:** Medium density, operational focus. Schedule state, staff status, exception queue. One view should show: "What needs my attention right now?"

**Reception:** High density, action-oriented. Guest arrivals, schedule flow, walk-in capacity, payment queue. Every piece of information maps to a potential action.

**Professional:** Minimal density, context-rich. Guest name, today's service, relevant history, formula. Everything they need, nothing they don't.

---

## Chapter 7: Navigation Mental Models

### How Humans Navigate Software

Navigation works when it matches how the user thinks about the content — not how developers organized the data.

**Domain-based navigation** — Organized by business area. "Schedule," "Relationships," "Revenue." Matches the owner's mental model of their business domains.

**Task-based navigation** — Organized by what you are trying to accomplish. "Check in a guest," "Process a payment," "View today's schedule." Matches the operational mental model of reception and managers.

**Time-based navigation** — Organized by when. "Today," "This week," "History." Matches the temporal mental models of all roles.

**Entity-based navigation** — Organized by what you are looking at. "This guest," "This appointment," "This staff member." Matches the focus of the current task.

AdoreU uses **layered navigation** that supports all four patterns simultaneously, with the primary navigation reflecting domain + time, and secondary/contextual navigation reflecting task + entity.

### The Navigation Architecture

**Primary navigation (sidebar)** — The business domains. Today / Schedule / Relationships / Business / Workspace / Reports / AI. Always visible, always accessible.

**Context navigation (page-level)** — The sub-domains within a domain. Within "Schedule": Calendar / Staff View / Waitlist / Availability.

**Entity navigation (drawer/panel)** — The specific entity being examined. A guest, an appointment, a staff member.

**Workflow navigation (step progress)** — Within a multi-step workflow. Booking → Confirmation → Check-in → Service → Checkout.

**Temporary navigation (modal/sheet)** — Actions with defined start and end. Adding a service, processing a refund, sending a message.

### Navigation Memory

Users do not want to navigate back to exactly where they were before. They want to return to the **context** they had before. AdoreU must maintain navigation state — if a manager was looking at a specific date's schedule when they switched to handle a guest complaint, they should return to that exact date when they return to Schedule.

---

## Chapter 8: The "Today" Mental Model

### Why "Today" is the Most Important Navigation Destination

For 80% of users, 80% of the time, the relevant context is today. The day's schedule, today's performance, who is coming in, what needs attention.

"Today" is not a date — it is a state of mind. The present moment of the business. AdoreU's Today view must feel like standing in the salon and seeing everything at once.

### What "Today" Must Show by Role

**Owner Today:**
- Business brief: Yesterday's performance vs. target
- Today's revenue forecast based on bookings
- Active signals and prepared actions
- Quick access to the schedule if needed

**Manager Today:**
- Schedule at a glance: All staff, all appointments, current status
- Exception queue: What needs attention
- Guest arrivals: Expected and actual
- Staff status: Present, late, absent

**Reception Today:**
- Live arrival board: Who is coming, who is here, who is waiting
- Next 2 hours: Upcoming arrivals and schedule state
- Walk-in availability: Where can a walk-in be accommodated right now
- Payment queue: Who needs to be checked out

**Professional Today:**
- Their personal schedule for the day
- Next guest: Name, services, key history in one card
- Current service: Timer, service notes access
- Quick access to guest history for the current client

---

## Chapter 9: Progressive Disclosure

### The Progressive Disclosure Principle

Show the minimum information needed to make the next decision. Make additional information available without friction when needed. Never show everything upfront.

Progressive disclosure in AdoreU:

**Level 0 (Always visible):** Business health indicator, active alerts, schedule state
**Level 1 (One interaction):** Guest profile summary, appointment details, today's schedule
**Level 2 (Two interactions):** Full guest history, detailed analytics, advanced settings
**Level 3 (Explicit navigation):** Historical reports, archive data, configuration options

### The Danger of Progressive Disclosure Abuse

Progressive disclosure can become a hiding mechanism — information that users need is buried under multiple clicks because someone decided to "keep the interface clean." This is wrong.

The test: If a receptionist needs information during a live guest interaction, it must be at Level 1 or Level 0. Level 2 is acceptable only for information needed before the guest arrives. Level 3 is for information that is never needed in real-time.

---

## Chapter 10: The Flow State Principle

### What Flow State Is

Flow state is the cognitive state of complete absorption in a challenging but manageable task. It is associated with peak performance, deep satisfaction, and the experience of time flying by. In hospitality, flow state is the goal for every professional during a service — the stylist so connected to the craft and the conversation that time disappears.

Flow state is destroyed by interruptions. Every software notification, pop-up, error message, or forced interaction during a service session is an interruption that breaks flow and degrades both the professional experience and the guest experience.

### The Non-Interruption Principle

AdoreU's governing rule for professional-facing features: **software never interrupts service**.

This means:
- No pop-up notifications during a service session
- No mandatory data entry between service stages
- No forced interactions for time-sensitive communication
- All alerts are deferred until natural break points

The one exception: safety-critical information (medical alert relevant to the current service) may interrupt. This is the only acceptable interruption, and it must be clearly distinguished from all other alert types.

---

## Chapter 11: The AI Mental Model

### How Users Should Think About AdoreU's AI

The risk of AI in hospitality software is twofold: users either over-trust it (acting on poor recommendations without judgment) or under-trust it (ignoring valuable intelligence because they don't understand it).

The goal is calibrated trust — users who understand what the AI knows, why it is making a recommendation, and how confident it is. This enables effective collaboration between human expertise and machine intelligence.

### The AdoreU AI Mental Model Framework

**AI as a knowledgeable colleague, not an oracle.** The AI has observed the business across hundreds or thousands of data points. It sees patterns that are invisible to human perception. But it does not have judgment about values, context, or the human factors that shape every business decision. It should be treated as an extremely well-informed advisor, not an autonomous decision-maker.

**AI confidence is explicit.** Every AI recommendation carries a confidence signal. "High confidence: 94% — based on 18 similar situations in your business." This allows users to calibrate their response appropriately.

**AI reasoning is accessible.** Behind every recommendation is an explanation: "I noticed that this guest hasn't rebooked in 8 weeks, which is 3 weeks past their typical visit interval. Their last 4 visits have been with the same stylist who is fully booked for the next 3 weeks. I recommend proactively offering them an alternative professional."

**AI is correctable.** When the AI is wrong, users must be able to correct it easily. "This recommendation is not right for this client" should feed back into the model. The AI should learn from corrections.

**AI is trustworthy because it earns trust.** New businesses see conservative AI behavior — recommendations with lower confidence, more explanation, more human approval required. As the AI proves itself correct, autonomy levels increase incrementally.

---

## Chapter 12: Context Switching Architecture

### The Context Switching Problem

Salon operations require constant context switching — moving from a guest check-in to a phone booking to a payment to a staff question to a schedule adjustment in the span of 10 minutes. Each switch requires the user to:

1. Exit the current context
2. Orient to the new context
3. Complete the new task
4. Return to the previous context (or move to another)

Poor software makes each of these steps cognitively expensive. Great software makes the switches nearly invisible.

### AdoreU's Context Switching Rules

**Preserve state across switches.** If a user was editing a booking when they received an urgent message requiring them to switch contexts, the booking state must be preserved and resumable when they return.

**Provide clear context indicators.** At every moment, the user must know: "Where am I? What am I doing?" A persistent context breadcrumb or active task indicator ensures orientation.

**Support quick actions without full context switches.** Common operations (checking in a guest, looking up a client's last visit, processing a payment) must be available as quick actions that do not require full navigation to the relevant section.

**Close contexts cleanly.** When a context is complete, close it cleanly. Do not leave fragments of previous contexts littering the interface.

---

## Chapter 13: Experience Templates

### What Experience Templates Are

An experience template is the complete set of information, actions, and context a user needs to accomplish a specific business workflow. Rather than asking users to navigate to information, AdoreU assembles the template automatically when a workflow begins.

**The Check-In Template:**
When a guest arrives for their appointment, the system automatically assembles:
- Guest name, photo (if available), and visit count
- Today's appointment details (service, professional, time)
- Any relevant flags (VIP, medical notes, preparation required)
- Quick actions (confirm arrival, adjust appointment, add service)
- Guest history summary (last visit, last service, standing preferences)

The receptionist sees everything they need. Nothing they don't.

**The Service Start Template (Professional view):**
When a professional begins a service:
- Guest name and relationship duration ("Sarah, 3-year client")
- Today's services
- Last visit date and service
- Formula history (for colour/chemical services)
- Guest notes ("Prefers minimal conversation initially, opens up during color processing")
- Service-specific preparation requirements
- Before photo prompt if applicable

**The Checkout Template:**
When a service is completed and checkout begins:
- Services rendered (pre-populated from the appointment)
- Retail recommendations based on today's service and guest history
- Membership and package eligibility
- Tip prompt
- Payment options
- Rebooking prompt

---

## Chapter 14: The Hospitality Experience Architecture

### Digital Hospitality

The physical hospitality experience has been perfected over centuries. The guest is welcomed, made comfortable, cared for, and departed with warmth. The challenge of digital hospitality is extending this warmth into every digital touchpoint — the booking confirmation, the reminder message, the checkout experience, the follow-up.

Most software fails at digital hospitality because it treats digital touchpoints as administrative tasks rather than relationship moments.

**Administrative confirmation email:** "Your appointment has been confirmed. Date: Tuesday, 14 July. Time: 10:00 AM. Reference: APT-28471."

**Hospitality-first confirmation message:** "Hi Sarah! Your appointment with Emma is confirmed for Tuesday at 10 AM. Emma is looking forward to your colour refresh 🌿 We'll send a reminder the day before. If anything changes, just let us know."

The information is the same. The experience is completely different.

### The Experience Hierarchy

```
Business Outcome
(Client feels recognized, valued, and served at the highest level)
          ↑
Decision
(Rebooking rate improved; client retention improved)
          ↑
Information
(System assembled complete guest context for every touchpoint)
          ↑
Workflow
(Check-in, service, checkout executed without friction)
          ↑
Interaction
(Each touchpoint was warm, clear, and appropriately personal)
          ↑
UI
(Interface was clean, fast, and guided attention correctly)
          ↑
Motion
(Transitions were smooth and supported comprehension)
          ↑
Pixels
(Visual design reflected premium quality of the business)
```

Every decision in every layer must be justified by its contribution to the layer above it. Pixels that don't serve motion. Motion that doesn't serve UI. UI that doesn't serve interaction. These are waste.

---

## Chapter 15: The Anticipation Principle

### Software That Thinks Ahead

The highest expression of experience design is anticipation — the software knows what the user needs before they realize they need it.

**Anticipation examples in AdoreU:**

When a receptionist's screen shows an appointment marked "Running 15 minutes late," the system has already:
- Calculated the impact on subsequent appointments
- Prepared a message to the waiting guest
- Identified which subsequent appointment can absorb the delay
- Flagged if any subsequent appointment cannot absorb the delay

The receptionist doesn't need to ask "what are my options?" The options are already prepared.

When a professional is about to start a colour service:
- The formula from the last colour visit is pre-loaded
- Any changes the guest mentioned last time are highlighted
- The recommended timing for this client's hair type is displayed
- A reminder appears if the guest mentioned a special occasion at their last visit

When an owner sees a low-revenue Wednesday on next week's schedule:
- The AI has already identified which clients are typically available midweek
- A campaign targeting midweek slots is ready to launch with one approval
- A discount recommendation is prepared for off-peak hours

This is not magic. It is systematic anticipation — the AI observing patterns and preparing responses before they are needed.

---

## Chapter 16: Mental Model Validation Framework

### How to Know If Mental Models Are Correctly Served

**Test 1: The First-Second Test.** Can the user identify what the current screen is for within one second of looking at it? If not, the primary purpose is not clear enough.

**Test 2: The Next Action Test.** Within three seconds of arriving at any screen, can the user identify the most logical next action? If not, the action hierarchy is wrong.

**Test 3: The Lost User Test.** If a user's attention was interrupted and they returned to the screen 2 minutes later, can they immediately re-orient? If not, contextual state is insufficient.

**Test 4: The Vocabulary Test.** Does every label, button, and heading use the vocabulary of the business user, not the vocabulary of the software developer? "Complete Service" not "Mark Status = Done."

**Test 5: The Urgency Test.** If something requires immediate action, does it feel urgent? If something is informational, does it feel calm? If the urgency hierarchy is wrong, users will either panic unnecessarily or miss important information.

**Test 6: The Role Isolation Test.** Show the screen to someone in the target role who has never seen it before. Without instruction, can they navigate it correctly? If a receptionist needs to be trained to use a reception screen, the screen is wrong.

---

## Chapter 17: The Design Thinking Framework

### From Mental Model to Design Decision

Every design decision in AdoreU must follow this path:

1. **Whose mental model does this serve?** Identify the primary role(s).
2. **What is their current context?** Time horizon, task, attention state.
3. **What information do they need?** At what level of the information hierarchy?
4. **What action must be enabled?** With what level of friction?
5. **What should be invisible?** What information is not relevant in this context?
6. **How does this connect to what came before and what comes after?** What is the workflow context?

If any of these questions cannot be answered confidently, the design is not ready.

### The Anti-Patterns to Eliminate

**Dashboard stuffing:** Putting every metric on one screen because someone might want to see all of it. Mental model reality: nobody wants all of it at once. They want the right thing at the right time.

**Navigation proliferation:** Adding navigation items for every feature. Mental model reality: navigation items are cognitive overhead. Every item adds load. Only items that represent genuine destinations belong.

**Form sprawl:** Creating forms with every possible field because the data might be useful. Mental model reality: forms that require excessive input create friction and errors. Show only what is necessary for the current context.

**Alert storms:** Sending notifications for every event because it might be important. Mental model reality: when everything is urgent, nothing is urgent. Notifications must be ruthlessly prioritized.

**Report orientation:** Showing raw data tables as the primary interface. Mental model reality: tables are evidence, not signals. Nobody starts their day wanting to look at a table. They start wanting to know if things are okay.

---

## Experience Architecture Deliverables

✅ Five primary mental models defined and operationalized  
✅ Time horizon matrix establishing temporal models by role  
✅ Decision mental models by role  
✅ Attention architecture with the 3-second rule  
✅ Information hierarchy (Signal → Context → Evidence → Decision → Action)  
✅ Navigation mental models and the AdoreU navigation architecture  
✅ The "Today" mental model by role  
✅ Progressive disclosure principles  
✅ Flow state protection principles  
✅ AI mental model framework  
✅ Context switching architecture  
✅ Experience templates for core workflows  
✅ The experience hierarchy  
✅ The anticipation principle  
✅ Mental model validation framework  
✅ Design thinking framework and anti-patterns  

---

*This document is the cognitive blueprint of AdoreU. Every navigation decision, information hierarchy choice, AI presentation pattern, and interaction design must trace back to the mental models defined here. Violation of these mental models is a category-1 design failure.*
