
**WTF GYMS**

Engineering Division


**DATA SPECIFICATION**

WTF LivePulse — Seed Data Requirements

|<p>**COMPANION DOCUMENT — READ BEFORE CODING**</p><p></p><p>This document defines the data your seed script must produce.</p><p>**Writing the seed script is your job. We only tell you what data must exist.**</p>|
| :-: |

|<p>**Gyms**</p><p>**10 Locations**</p>|<p>**Members**</p><p>**5,000 Records**</p>|<p>**Check-ins**</p><p>**~270,000 Events**</p>|<p>**History Depth**</p><p>**90 Days**</p>|
| :-: | :-: | :-: | :-: |

**CONFIDENTIAL — FOR CANDIDATE USE ONLY**

WTF Gyms Engineering Division  |  India  |  2025



|**WTF LIVEPULSE — Data Specification**|Companion Document  |  CONFIDENTIAL|
| :- | -: |

# **1. Purpose of This Document**


This document is a companion to the WTF LivePulse Technical Assignment. It tells you exactly what data your seed script must produce — the gyms, the members, the check-in history, the payment history, and the behavioural patterns that make the data realistic.

It does not tell you how to write the seed script. That is your job. Writing a seed script that produces realistic, statistically correct data at scale is itself part of what we are evaluating. A candidate who seeds 10 rows and demos against an empty database is not passing.

|**The Core Rule**|
| :- |
|Your seed script runs automatically when Docker Compose starts for the first time. A reviewer opens the dashboard and immediately sees 10 gyms, real activity patterns, meaningful analytics, and a functioning anomaly detection engine — with zero manual intervention. If your seed produces toy data, your dashboard will look like a toy. The data is the product.|

# **2. Gym Locations — Exact Specification**


Your seed script must create exactly 10 gym records. The names, cities, and capacities are specified below. You must use these exact values — reviewers will verify gym names, cities, and capacities against this document. Do not invent different gyms.

|**#**|**Gym Name**|**City**|**Capacity**|**Opens**|**Closes**|**Status**|
| :-: | :-: | :-: | :-: | :-: | :-: | :-: |
|1|**WTF Gyms — Lajpat Nagar**|New Delhi|220|05:30|22:30|**active**|
|2|**WTF Gyms — Connaught Place**|New Delhi|180|06:00|22:00|**active**|
|3|**WTF Gyms — Bandra West**|Mumbai|300|05:00|23:00|**active**|
|4|**WTF Gyms — Powai**|Mumbai|250|05:30|22:30|**active**|
|5|**WTF Gyms — Indiranagar**|Bengaluru|200|05:30|22:00|**active**|
|6|**WTF Gyms — Koramangala**|Bengaluru|180|06:00|22:00|**active**|
|7|**WTF Gyms — Banjara Hills**|Hyderabad|160|06:00|22:00|**active**|
|8|**WTF Gyms — Sector 18 Noida**|Noida|140|06:00|21:30|**active**|
|9|**WTF Gyms — Salt Lake**|Kolkata|120|06:00|21:00|**active**|
|10|**WTF Gyms — Velachery**|Chennai|110|06:00|21:00|**active**|

|**Seeding Instruction — Gyms**|
| :- |
|- Use gen\_random\_uuid() for IDs — do not hardcode UUIDs|
|- The status field for all 10 gyms must be 'active' at seed time|
|- Operating hours matter — your zero check-in anomaly detector uses opens\_at and closes\_at to determine if a gym should have traffic|
|- Store the gym UUIDs in memory after insertion — you will need them to seed members and check-ins|

# **3. Member Data — Volume & Distribution**


Your seed script must create exactly 5,000 member records distributed across the 10 gyms. The distribution is not even — larger gyms have more members. Use the percentages below.

## **3.1  Member Distribution by Gym**

|**Gym**|**% of Members**|**Member Count**|**Monthly**|**Quarterly**|**Annual**|**Active %**|
| :-: | :-: | :-: | :-: | :-: | :-: | :-: |
|**Lajpat Nagar**|13%|**650**|325 (50%)|195 (30%)|130 (20%)|88%|
|**Connaught Place**|11%|**550**|220 (40%)|220 (40%)|110 (20%)|85%|
|**Bandra West**|15%|**750**|300 (40%)|300 (40%)|150 (20%)|90%|
|**Powai**|12%|**600**|240 (40%)|240 (40%)|120 (20%)|87%|
|**Indiranagar**|11%|**550**|220 (40%)|220 (40%)|110 (20%)|89%|
|**Koramangala**|10%|**500**|200 (40%)|200 (40%)|100 (20%)|86%|
|**Banjara Hills**|9%|**450**|225 (50%)|135 (30%)|90 (20%)|84%|
|**Sector 18 Noida**|8%|**400**|240 (60%)|100 (25%)|60 (15%)|82%|
|**Salt Lake**|6%|**300**|180 (60%)|90 (30%)|30 (10%)|80%|
|**Velachery**|5%|**250**|150 (60%)|75 (30%)|25 (10%)|78%|

## **3.2  Member Field Specifications**
Each member record must contain the following data. Use a realistic Indian name generator or a static list of 500 names randomly assigned. Emails and phone numbers can be generated programmatically.

|**Field**|**Rule**|**Example Values**|
| :-: | :-: | :-: |
|**name**|Indian full names — first name + last name. Must look realistic.|Rahul Sharma, Priya Mehta, Ankit Verma, Neha Gupta, Arjun Patel|
|**email**|Generated from name: firstname.lastname+random@gmail.com or similar. No duplicate emails.|rahul.sharma42@gmail.com|
|**phone**|10-digit Indian mobile number starting with 9, 8, or 7.|9876543210|
|**plan\_type**|Distributed per gym table above: 'monthly', 'quarterly', or 'annual'.|monthly|
|**member\_type**|80% new joiners, 20% renewals at seed time.|new|
|**status**|Per the Active % column in the gym table. Remainder split: 8% inactive, 4% frozen.|active|
|**joined\_at**|Random date within the last 90 days for active members. Inactive members may have joined 91–180 days ago.|2025-01-15 09:30:00+05:30|
|**plan\_expires\_at**|Monthly: joined\_at + 30 days. Quarterly: + 90 days. Annual: + 365 days.|2025-02-15 09:30:00+05:30|
|**last\_checkin\_at**|See Section 3.3. Inactive/churn-risk members must have old timestamps here.|2025-03-10 07:45:00+05:30|

## **3.3  Churn Risk Members — Mandatory Segment**
The churn risk panel in the analytics dashboard must have data to display. Your seed script must deliberately create a churn risk population within the active member pool.

|**Churn Tier**|**last\_checkin\_at**|**Count (across all gyms)**|**Displayed Risk Level**|
| :-: | :-: | :-: | :-: |
|**High Risk**|45 to 60 days ago|**Minimum 150 active members**|**HIGH**|
|**Critical Risk**|More than 60 days ago|**Minimum 80 active members**|**CRITICAL**|
|**Healthy (control group)**|Within last 44 days|**Remaining active members**|Not shown in churn panel|

|**Critical: last\_checkin\_at must match check-in history**|
| :- |
|- last\_checkin\_at on the members table must always equal the timestamp of their most recent record in the checkins table|
|- If you set last\_checkin\_at = 50 days ago, there must be an actual checkins row with that timestamp for that member|
|- Mismatches between last\_checkin\_at and checkins table will cause incorrect analytics — reviewers will spot this|

# **4. Check-in History — Volume & Behavioural Patterns**


This is the most complex part of the seed. Check-in data must follow realistic gym usage patterns. A flat distribution (e.g. same number of check-ins every hour of every day) will produce a useless heatmap and fail the peak hours module.

|**Target Volume**|
| :- |
|Across all 10 gyms and 90 days of history, your seed must produce approximately 270,000 check-in records in the checkins table. This works out to roughly 300 check-ins per gym per day on average, which is realistic for a 150-member gym at 2 visits/member/week.|

## **4.1  Hourly Distribution Pattern**
Check-ins must follow this hourly pattern within each operating day. Your seed algorithm must weight check-in generation by these multipliers when distributing events across the day.

|**Hour Block**|**Time Window**|**Traffic Multiplier**|**Description**|
| :-: | :-: | :-: | :-: |
|**Dead Night**|00:00 – 05:29|0\.00×|Gym is closed. Zero check-ins generated.|
|**Early Morning**|05:30 – 06:59|0\.60×|Early risers, pre-work crowd starting. Moderate volume.|
|**Morning Rush**|07:00 – 09:59|**1.00×  ← PEAK**|Primary morning rush. Maximum weekday traffic. This is your baseline 1.0.|
|**Mid Morning**|10:00 – 11:59|0\.40×|Post-rush drop-off. Housewives, freelancers, WFH crowd.|
|**Lunch Slot**|12:00 – 13:59|0\.30×|Some office workers. Generally quiet.|
|**Afternoon**|14:00 – 16:59|0\.20×|Quietest period of the day. Minimal traffic.|
|**Evening Rush**|17:00 – 20:59|**0.90×  ← PEAK**|Post-office crowd. Second-largest traffic block of the day.|
|**Late Evening**|21:00 – 22:30|0\.35×|Wind-down crowd. Reduces sharply at closing time.|
|**After Closing**|22:31 – 23:59|0\.00×|Gym is closed. Zero check-ins generated.|

## **4.2  Day-of-Week Distribution**
Weekly patterns must also be seeded correctly. Gyms are busiest Monday through Friday, with a moderate Saturday and a quiet Sunday.

|**Metric**|**Mon**|**Tue**|**Wed**|**Thu**|**Fri**|**Sat**|**Sun**|
| :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
|**Volume Multiplier**|**1.00×**|**0.95×**|**0.90×**|**0.95×**|**0.85×**|**0.70×**|**0.45×**|
|**Pattern**|Busiest|High|Moderate|High|Drops off|Weekend dip|Quietest|

## **4.3  Check-out Data Rules**
Every historical check-in (older than 2 hours from seed execution time) must have a corresponding check-out. Open check-ins (checked\_out IS NULL) should only exist for the simulated 'current day' data that your live simulator will manage.

|**Scenario**|**checked\_out Value**|**Reason**|
| :-: | :-: | :-: |
|Historical check-in (90 day seed)|checked\_in + random(45 min to 90 min)|Average gym session is 45–90 minutes. Randomise within this range.|
|Today's pre-seeded check-ins (morning session)|**NULL**|These represent members currently in the gym. The simulator will check them out over time.|
|Inactive / churn-risk members|checked\_in + random(45 min to 90 min)|Their last check-in was 45–60+ days ago and is closed. They have not returned since.|

## **4.4  Seed-Time 'Currently In Gym' Population**
When the seed runs, it should pre-populate a small number of open check-ins (checked\_out IS NULL) across the gyms to give the dashboard something to show immediately. These simulate members who are currently inside.

|**Gym Capacity Tier**|**Pre-seeded Open Check-ins**|**Occupancy %**|
| :-: | :-: | :-: |
|Large (250–300 capacity): Bandra West, Powai|25–35 open check-ins|~10–14%|
|Medium (160–220 capacity): Lajpat Nagar, CP, Indiranagar, Koramangala, Banjara Hills|15–25 open check-ins|~9–15%|
|Small (110–140 capacity): Noida, Salt Lake, Velachery|8–15 open check-ins|~7–13%|

|**Why This Matters**|
| :- |
|- The live occupancy counter on the dashboard reads: SELECT COUNT(\*) FROM checkins WHERE gym\_id = $1 AND checked\_out IS NULL|
|- If all historical check-ins have checked\_out set, the counter shows 0 for every gym on load — the dashboard looks broken|
|- Pre-seeded open check-ins ensure the dashboard has meaningful live data from the first second|
|- The simulator engine will then add to and modify these counts as it runs|


# **5. Payment History — Amounts & Distribution**


Every member must have at least one payment record corresponding to their plan type. Members joined within the last 90 days should have exactly one payment. Members with a renewal type (member\_type = 'renewal') must have two payments — the original and one renewal.

## **5.1  Membership Plan Pricing**
Use these exact amounts. Reviewers will validate revenue totals against expected ranges calculated from these prices.

|**Plan Type**|**Amount (₹)**|**Duration**|**payment\_type**|
| :-: | :-: | :-: | :-: |
|**monthly**|₹1,499|30 days|new or renewal|
|**quarterly**|₹3,999|90 days|new or renewal|
|**annual**|₹11,999|365 days|new or renewal|

## **5.2  Payment Timestamp Rules**
- Payment paid\_at must equal the member's joined\_at timestamp (within ±5 minutes)
- For renewal members, the first payment's paid\_at = joined\_at (original join date, which may be 91–180 days ago)
- For renewal members, the second payment's paid\_at = joined\_at + plan duration (e.g., monthly renewal member's second payment = 30 days after first payment)
- Payments must never have a future paid\_at — all historical payments are in the past

## **5.3  Expected Revenue Ranges (For Reviewer Validation)**
After seeding, reviewers will check that the cross-gym revenue query returns values within the expected ranges. If your numbers are wildly different, your seed data pricing is wrong.

|**Gym**|**Expected 30-day Revenue (Min)**|**Expected 30-day Revenue (Max)**|**Key Variable**|
| :-: | :-: | :-: | :-: |
|**Bandra West**|₹3,50,000|₹5,50,000|Largest gym, high annual mix|
|**Powai**|₹3,00,000|₹4,80,000|Large gym, metro Mumbai|
|**Lajpat Nagar**|₹2,50,000|₹4,00,000|Strong monthly plan mix|
|**Indiranagar**|₹2,20,000|₹3,80,000|High active %|
|**Connaught Place**|₹2,00,000|₹3,50,000|Central Delhi premium|
|**Koramangala**|₹1,80,000|₹3,00,000|Tech crowd, mixed plans|
|**Banjara Hills**|₹1,50,000|₹2,50,000|Smaller capacity|
|**Sector 18 Noida**|₹1,20,000|₹2,00,000|Dominated by monthly plans|
|**Salt Lake**|₹90,000|₹1,50,000|Smallest active base|
|**Velachery**|₹80,000|₹1,30,000|Entry-level market|


# **6. Anomaly Test Scenarios — Pre-built in Seed**


Your anomaly detection engine must be testable from day one. The seed data must set up three specific situations that will trigger anomalies as soon as the system starts. Without these, reviewers cannot verify your anomaly detection logic.

|**This is a Test Setup Requirement — Not Optional**|
| :- |
|- Reviewers will look for anomaly records in the anomalies table within 60 seconds of docker compose up|
|- If no anomalies appear, reviewers cannot verify Module 3 — the anomaly detection engine|
|- You must deliberately construct the data situations below so that your detector fires immediately|
|- You do not insert anomaly records directly in the seed — your detector must discover and insert them|

## **6.1  Scenario A — Zero Check-in Alert (Velachery Gym)**
Configure Velachery (Gym 10) seed data so that it has no open check-ins and its most recent check-in row is more than 2 hours old. When the anomaly detector runs its first cycle (within 30 seconds of startup), it must detect this and insert a zero\_checkins anomaly record.

|**Setup Parameter**|**Required Value**|
| :-: | :-: |
|**Gym**|WTF Gyms — Velachery (the smallest gym — easiest to drain)|
|**Open check-ins**|**0 (zero members currently checked in)**|
|**Last checkin row**|checked\_in timestamp must be at least 2 hours and 10 minutes before seed execution time|
|**Gym status**|'active' — gym must appear operational for the alert to be valid|
|**Expected anomaly**|**type = 'zero\_checkins', severity = 'warning', resolved = false**|

## **6.2  Scenario B — Capacity Breach Alert (Bandra West Gym)**
Configure Bandra West (Gym 3, capacity = 300) with enough open check-ins to exceed 90% occupancy at seed time. With 300 capacity, 90% = 270 members. Seed at least 275 open check-ins for this gym so the capacity breach detector fires.

|**Setup Parameter**|**Required Value**|
| :-: | :-: |
|**Gym**|WTF Gyms — Bandra West (capacity = 300, the largest gym)|
|**Open check-ins to seed**|**Between 275 and 295 (checked\_out = NULL). All checked\_in within the last 90 minutes.**|
|**Resulting occupancy %**|91–98% — clearly above the 90% breach threshold|
|**Expected anomaly**|**type = 'capacity\_breach', severity = 'critical', resolved = false**|
|**Auto-resolve condition**|When the simulator runs and members start checking out, occupancy will drop below 85%. Your detector must then set resolved = true on this anomaly record.|

## **6.3  Scenario C — Revenue Drop Alert (Salt Lake Gym)**
Configure the payment history for Salt Lake (Gym 9) so that today's revenue is significantly below the same day of the prior week. This requires deliberate construction of last-week and this-week payment records.

|**Setup Parameter**|**Required Value**|
| :-: | :-: |
|**Gym**|WTF Gyms — Salt Lake (Kolkata — smaller, easier to manipulate payment volume)|
|**Same day last week revenue**|Seed at least 8–10 payments totalling ≥ ₹15,000 on the matching weekday 7 days ago|
|**Today's revenue (at seed time)**|**Seed 0 to 2 payments totalling ≤ ₹3,000 for today. This creates a >70% revenue drop.**|
|**Expected anomaly**|**type = 'revenue\_drop', severity = 'warning', resolved = false**|
|**Important note**|Do not manipulate payment history for any other gym. The revenue drop must only fire for Salt Lake at seed time.|

# **7. Seed Script — Technical Requirements**


This section defines the technical constraints for how the seed script must be built. Not what data it produces (that is defined above) — but how it must behave as a script.

## **7.1  Execution Behaviour**
- The seed script must be idempotent — if run twice, it must not create duplicate records. Use an INSERT ... ON CONFLICT DO NOTHING pattern, or check for existing data before seeding.
- The seed must run automatically when Docker Compose starts the database for the first time. Place SQL migration files in the directory mapped to /docker-entrypoint-initdb.d/ in the Postgres container — Postgres auto-executes any .sql files placed there on first initialisation.
- The seed must complete within 120 seconds. If it takes longer, the backend service will attempt to start before the database is ready and will fail.
- All 5,000 members must be inserted before any check-in records are inserted — foreign key constraints require this order.
- The script must print progress to stdout: e.g. 'Seeding gyms... done', 'Seeding 5000 members... done', 'Seeding 90 days of check-ins... done'. Reviewers watch the Docker logs.

## **7.2  Implementation Options**
You may implement the seed using any of the following approaches. Choose what you can execute fastest given your tooling.

|**Approach**|**How It Works**|**Trade-offs**|
| :-: | :-: | :-: |
|**SQL files in /docker-entrypoint-initdb.d/**|PostgreSQL auto-runs .sql files on first init. Write a large SQL file with INSERT statements or a PL/pgSQL seed function.|Simplest. No Node.js dependency. But generating 270k rows in SQL can be verbose unless you use generate\_series().|
|**Node.js seed script (backend/src/db/seeds/seed.js)**|Backend runs seed.js on startup if database is empty. Uses pg pool to batch insert records. Can use faker.js or similar for name generation.|Most flexible. Allows JavaScript logic for pattern generation. Requires careful startup ordering in Docker Compose.|
|**PostgreSQL generate\_series() in SQL**|Use generate\_series(NOW() - INTERVAL '90 days', NOW(), INTERVAL '1 day') to generate date ranges, combined with random() for distribution logic inside SQL.|Powerful and fast. Stays inside the DB. Requires comfort with PostgreSQL functions. Impressive if done well.|

## **7.3  Performance Requirement for the Seed Itself**
Inserting 270,000+ rows one-by-one is extremely slow. Your seed script must use batch inserts. A well-written seed should complete in under 60 seconds.

|**Batch Insert Pattern (Language-Agnostic)**|
| :- |
|- Insert records in batches of 500–1000 rows per query using multi-row VALUES syntax|
|- Do not use individual INSERT statements in a loop — 270,000 individual inserts will take 5–10 minutes|
|- In Node.js: use COPY or parameterised multi-row inserts via pg.query()|
|- In SQL: use INSERT INTO checkins SELECT ... FROM generate\_series() — this is the most efficient approach|
|- After bulk insert of checkins, run UPDATE members SET last\_checkin\_at = ... in a single batch UPDATE using a subquery|


# **8. Post-Seed Validation Checklist**


After your seed script runs, execute these SQL queries directly against your database. All results must match the expected values. Reviewers will run these same queries during evaluation.

|**#**|**Validation Query**|**Expected Result**|**Tests**|
| :-: | :-: | :-: | :-: |
|**V1**|SELECT COUNT(\*) FROM gyms|**Exactly 10**|Gym seeding|
|**V2**|SELECT COUNT(\*) FROM members|**Exactly 5,000**|Member volume|
|**V3**|SELECT COUNT(\*) FROM members WHERE status = 'active'|**Between 4,100 and 4,400**|Active % per spec|
|**V4**|SELECT COUNT(\*) FROM checkins|**Between 250,000 and 300,000**|Check-in volume|
|**V5**|SELECT COUNT(\*) FROM checkins WHERE checked\_out IS NULL|**Between 100 and 350**|Live occupancy seed|
|**V6**|SELECT COUNT(\*) FROM payments|**Between 5,000 and 6,000**|Payment volume|
|**V7**|SELECT COUNT(\*) FROM members WHERE last\_checkin\_at < NOW() - INTERVAL '45 days' AND status = 'active'|**Minimum 230**|Churn risk population|
|**V8**|SELECT COUNT(\*) FROM checkins WHERE gym\_id = (SELECT id FROM gyms WHERE name ILIKE '%Bandra%') AND checked\_out IS NULL|**Between 270 and 300**|Capacity breach setup|
|**V9**|SELECT COUNT(\*) FROM checkins WHERE gym\_id = (SELECT id FROM gyms WHERE name ILIKE '%Velachery%') AND checked\_out IS NULL|**0**|Zero check-in setup|
|**V10**|SELECT SUM(amount) FROM payments WHERE gym\_id = (SELECT id FROM gyms WHERE name ILIKE '%Bandra%') AND paid\_at >= NOW() - INTERVAL '30 days'|**Between ₹3,50,000 and ₹5,50,000**|Revenue range check|

|**Before Submitting — Run These Checks Yourself**|
| :- |
|- Run every validation query above. If any fails, fix the seed before submitting.|
|- Run docker compose down -v && docker compose up to test a true cold start — volumes are deleted, seed runs fresh|
|- Open the dashboard and visually verify: Bandra West shows ~90%+ occupancy, Velachery shows 0, all 10 gyms appear|
|- Check the anomalies table — within 60 seconds of startup, at least 3 anomaly records should exist|
|- Confirm the activity feed shows events — if the simulator is not running, no new events will appear, but seed-time events should appear on load|

# **9. Common Mistakes — What Will Get You Marked Down**


|**Mistake**|**Impact**|**How to Avoid**|
| :-: | :-: | :-: |
|**Flat hourly distribution — same number of check-ins every hour**|Heatmap looks like a solid block. No peaks detectable. Analytics module fails visually.|Apply the hourly multipliers in Section 4.1 when generating check-in timestamps.|
|**All check-ins have a checked\_out value — no open sessions**|Every gym shows 0 occupancy at startup. Live dashboard appears broken.|Seed between 100–350 open check-ins per Section 4.4.|
|**All members have last\_checkin\_at within last 7 days**|Churn risk panel is empty. Analytics Module 2 fails.|Deliberately set 230+ members with old last\_checkin\_at per Section 3.3.|
|**Seed runs one INSERT at a time in a loop**|Seed takes 10–20 minutes. Backend starts before DB is ready. Everything fails.|Use batch inserts or generate\_series(). Target < 60 second seed time.|
|**Anomaly test scenarios not constructed**|Reviewer waits 5 minutes and sees no anomalies. Module 3 cannot be verified.|Follow Section 6 exactly for all 3 gyms.|
|**last\_checkin\_at on members table doesn't match checkins table**|Churn detection query returns incorrect results. Data inconsistency visible in review.|After seeding check-ins, UPDATE members SET last\_checkin\_at via a subquery.|
|**Revenue amounts different from spec**|Cross-gym revenue chart shows wrong rankings. Reviewer validation queries fail.|Use exactly ₹1,499 / ₹3,999 / ₹11,999 for the three plan types.|
|**Seed is not idempotent — creates duplicates on restart**|docker compose down && docker compose up creates 10,000 members instead of 5,000.|Add IF NOT EXISTS checks or ON CONFLICT DO NOTHING to all inserts.|

# **10. Final Instruction**


|**Your seed is your foundation. Everything else runs on top of it.**|
| :- |
|A great seed script takes 20–30 minutes to build when using AI correctly. Prompt your AI tool with the exact specifications in this document — the gym names, the hourly multipliers, the member distribution table, the anomaly scenarios. A good AI-native engineer will feed this entire document to their model and walk away with a working seed script in minutes.|
|A poor engineer will try to write the seed manually, run out of time, and submit a system with 10 test members and a flat distribution that makes every chart useless.|
|**Use this document exactly as it is written. The specifications are not approximate — they are the review standard.**|

WTF Gyms Engineering Division  |  Data Specification v1.0

Confidential — For Candidate Use Only

|WTF Gyms Engineering  |  Data Specification|Page |
| :- | -: |

