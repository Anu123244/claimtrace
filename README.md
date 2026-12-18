
# 🔍 ClaimTrace — Lost & Found Management Portal

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![EJS](https://img.shields.io/badge/EJS-Frontend-B4CA65?style=for-the-badge)

> Lost Something? Let's Find It.

ClaimTrace is a full-stack Lost & Found Management Portal designed to simplify the process of reporting, identifying, verifying, and returning lost belongings within universities and organizations.

The platform provides a centralized and structured environment where users can report lost or found items, track report statuses, explore found items, and receive notifications. Administrators can review reports, approve or decline submissions, manually match corresponding items, and manage the physical verification and return process.

This project was developed as part of my undergraduate internship at **BMIT Solutions Ltd.**

---

## 📑 Table of Contents

- [Project Objectives](#-project-objectives)
- [Key Features](#-key-features)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [System Workflow](#-system-workflow)
- [Database Design](#-database-design)
- [Application Screenshots](#-application-screenshots)
- [Installation and Setup](#-installation-and-setup)
- [Security and Privacy](#-security-and-privacy)
- [Challenges and Solutions](#-challenges-and-solutions)
- [Future Improvements](#-future-improvements)
- [Learning Outcomes](#-learning-outcomes)
- [Developer](#-developer)

---

## 🎯 Project Objectives

- Establish a centralized platform for lost and found management.
- Reduce the difficulties associated with traditional lost and found procedures.
- Enable users to report lost and found belongings efficiently.
- Protect sensitive item identification information.
- Prevent unauthorized and fraudulent ownership claims through administrative verification.
- Facilitate communication between item owners and finders.
- Maintain organized records of matched and returned belongings.
- Promote a responsible, trustworthy, and connected campus community.

---

## ✨ Key Features

### 👤 User Module

- User registration and login.
- Secure session-based authentication.
- Personalized user dashboard.
- Separate lost item and found item reporting forms.
- Item image uploading.
- Public descriptions and private identification details.
- Personal lost and found report history.
- Report status tracking.
- Public found-item listings.
- Search and category-based filtering.
- In-app notification system.
- Mark-as-read notification functionality.
- Logout functionality.

### 🛡️ Admin Module

- Role-based administrative access.
- Dedicated admin dashboard.
- Statistical overview of reported items.
- Separate approval queues for lost and found reports.
- Review of submitted reports and item images.
- Approve or decline submitted reports.
- Access to private identification information.
- Manual matching of approved lost and found reports.
- Separate customizable notifications for owners and finders.
- Active match management.
- Physical verification and handover confirmation.
- Return records history.
- Item status management.

### 🔔 Notification System

- Notifications generated after administrative matching.
- Separate messages for the item owner and finder.
- Customizable notification messages.
- Instructions regarding physical verification and item collection.
- Read and unread notification tracking.
- Notification access through the user dashboard.

### 🔎 Search and Discovery

- Public feed displaying eligible found items.
- Keyword-based search.
- Category-based filtering.
- Status-based filtering.
- Item images and public descriptions.
- Protection of confidential identification details.

---

## 🛠 Technology Stack

| Category | Technology |
|----------|------------|
| Programming Language | JavaScript |
| Frontend | HTML, EJS |
| Styling | Tailwind CSS |
| Backend | Node.js |
| Web Framework | Express.js |
| Database | MySQL |
| Database Driver | mysql2 |
| Authentication | express-session |
| Password Security | bcryptjs |
| Session Storage | express-mysql-session |
| File Upload | Multer |
| Environment Configuration | dotenv |
| Code Editor | Visual Studio Code |
| Database Management | MySQL Workbench |
| Version Control | Git |
| Repository Hosting | GitHub |

---

## 🏗 System Architecture

ClaimTrace follows a modular MVC-style architecture to separate application logic, user interfaces, routing, and database operations.

```mermaid
flowchart TD
    A[User or Administrator] --> B[Web Browser]
    B --> C[EJS and Tailwind CSS]
    C <--> D[Express.js Routes]
    D --> E[Authentication and Middleware]
    E --> F[Application Controllers]
    F <--> G[MySQL Database]
    F --> H[Notification Management]
    F --> I[Multer Image Upload]
    H --> G
    I --> J[Public Upload Directory]
```

### Architecture Components

- **Presentation Layer:** EJS templates and Tailwind CSS provide the user interface.
- **Application Layer:** Node.js and Express.js manage requests and business logic.
- **Controller Layer:** Handles authentication, item reporting, matching, notifications, and administrative operations.
- **Middleware Layer:** Controls authentication, authorization, and request processing.
- **Database Layer:** MySQL stores user accounts, reports, matches, notifications, and return-related information.

---

## 🔄 System Workflow

```mermaid
flowchart TD
    A[User Registration or Login] --> B[User Dashboard]
    B --> C[Report Lost Item]
    B --> D[Report Found Item]
    C --> E[Pending Admin Review]
    D --> E
    E --> F{Is the Report Valid?}
    F -->|No| G[Decline Report]
    F -->|Yes| H[Approve Report]
    H --> I[Ready for Matching]
    I --> J[Admin Manually Matches Reports]
    J --> K[Create Match Record]
    K --> L[Notify Item Owner]
    K --> M[Notify Item Finder]
    L --> N[Physical Verification]
    M --> N
    N --> O{Verification Successful?}
    O -->|No| P[Further Administrative Review]
    O -->|Yes| Q[Item Handover]
    Q --> R[Mark Item as Returned]
    R --> S[Maintain Return History]
```

### Workflow Description

1. A user creates an account and logs into the system.
2. The user submits a lost item or found item report.
3. The submitted report remains pending until reviewed by an administrator.
4. The administrator approves valid reports or declines invalid submissions.
5. Approved reports become available for administrative matching.
6. The administrator identifies corresponding lost and found reports.
7. A match record is created.
8. Separate notifications are sent to the owner and finder.
9. Both parties follow the provided instructions for physical verification.
10. The administrator confirms the successful handover.
11. The item is marked as returned and the recovery record is maintained.

---

## 🗄 Database Design

ClaimTrace uses a relational MySQL database to manage application data.

| Table | Description |
|-------|-------------|
| `users` | Stores registered user accounts, hashed passwords, and roles. |
| `items` | Stores found item reports and their statuses. |
| `lost_reports` | Stores lost item reports and their statuses. |
| `claims` | Stores claim-related information defined in the database schema. |
| `item_matches` | Maintains relationships between matched lost and found reports. |
| `notifications` | Stores user notifications and read statuses. |
| `sessions` | Maintains persistent authentication sessions. |

### Entity Relationship Overview

```mermaid
erDiagram
    USERS ||--o{ ITEMS : reports
    USERS ||--o{ LOST_REPORTS : submits
    USERS ||--o{ CLAIMS : makes
    USERS ||--o{ NOTIFICATIONS : receives
    ITEMS ||--o{ CLAIMS : associated_with
    ITEMS ||--o{ ITEM_MATCHES : matched_as_found
    LOST_REPORTS ||--o{ ITEM_MATCHES : matched_as_lost
    ITEM_MATCHES ||--o{ NOTIFICATIONS : generates
```

### Report Status Management

| Status | Description |
|--------|-------------|
| Pending | Report is awaiting administrative review. |
| Approved | Report has been validated by an administrator. |
| Declined | Report has been rejected during administrative review. |
| Claimed | Found item is associated with a claim or recovery process. |
| Returned | Item has been successfully handed over. |

Available statuses depend on the report type and database configuration.

---

## 📸 Application Screenshots

### 1. Homepage

The ClaimTrace homepage introduces the platform and provides users with convenient access to reporting, item discovery, registration, and login.

#### Landing Page

![ClaimTrace Homepage](claimtrace/screenshots/homepage1.png)

#### How ClaimTrace Works

![How ClaimTrace Works](claimtrace/screenshots/homepage2.png)

#### About ClaimTrace

![About ClaimTrace](claimtrace/screenshots/homepage3.png)

#### Explore Found Items

![Explore Found Items](claimtrace/screenshots/homepage4.png)

#### Community and Footer Section

![Community and Footer](claimtrace/screenshots/homepage5.png)

---

### 2. User Authentication

ClaimTrace provides registration and login interfaces with session-based authentication.

#### Login Page

![Login Page](claimtrace/screenshots/login.png)

#### Registration Page

![Registration Page](claimtrace/screenshots/registration.png)

---

### 3. User Dashboard

The user dashboard provides a personalized overview of reports, notifications, and available actions.

#### Dashboard Overview

![User Dashboard](claimtrace/screenshots/user1.png)

#### Personal Lost and Found Report History

![Report History](claimtrace/screenshots/user2.png)

#### Found Item Listings

![Found Item Listings](claimtrace/screenshots/user3.png)

#### Lost and Found Reporting Options

![Reporting Options](claimtrace/screenshots/user%204.png)

---

### 4. Lost Item Reporting

Users can report lost belongings by providing the item title, category, location, date, public description, private verification details, and an optional image.

#### Lost Item Report Form

![Lost Item Form](claimtrace/screenshots/user%20form1.png)

#### Private Verification Details and Image Upload

![Lost Item Verification Details](claimtrace/screenshots/user%20form2.png)

---

### 5. Found Item Reporting

Users who discover misplaced belongings can submit found item reports for administrative review.

#### Found Item Report Form

![Found Item Form](claimtrace/screenshots/foumd%20form1.png)

#### Private Details and Report Submission

![Found Item Submission](claimtrace/screenshots/found%20form2.png)

---

### 6. User Notification System

Users receive notifications when an administrator identifies a possible match. The notification interface provides instructions and read-status management.

![User Notifications](claimtrace/screenshots/user%20notificatiin.png)

---

### 7. Admin Dashboard

The administrative dashboard enables authorized administrators to monitor reports, review submissions, manage matches, and maintain return records.

#### Admin Dashboard Overview

![Admin Dashboard](claimtrace/screenshots/admin%20dashboard%201.png)

#### Report Approval and Rejection

Administrators can review lost and found reports, including public descriptions, private details, and uploaded images, before approving or declining submissions.

![Admin Approval Queue](claimtrace/screenshots/admin%20dashboard2.png)

#### Active Matches and Physical Verification

Administrators can review matched items and the information required to complete the physical verification process.

![Active Matches](claimtrace/screenshots/admin%20dashboard%203.png)

#### Physical Verification and Return Confirmation

After completing the necessary verification and handover procedures, administrators can confirm the successful return of an item.

![Return Confirmation](claimtrace/screenshots/admin%20dashboard4.png)

#### Return Records History and Matching Queue

The system maintains records of returned belongings and displays approved reports that are ready for matching.

![Return Records History](claimtrace/screenshots/admin%20dashboard5.png)

---

## 🚀 Installation and Setup

### Prerequisites

Ensure that the following software is installed:

- Node.js
- npm
- MySQL Server
- MySQL Workbench (optional)
- Git
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

Copy the HTTPS repository URL from the GitHub Code button.

```bash
git clone YOUR_REPOSITORY_URL
```

Navigate to the cloned project directory.

```bash
cd ClaimTrace
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure the Database

1. Open MySQL Workbench.
2. Connect to your local MySQL Server.
3. Create a database for ClaimTrace.
4. Import the database schema provided with the project.
5. Verify that all required tables have been created.

If the database schema is not included in the repository, obtain a structure-only SQL export from the developer.

### Step 4: Configure Environment Variables

Create a `.env` file in the project root directory.

```env
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=your_database_name
SESSION_SECRET=your_secure_random_secret
NODE_ENV=development
```

Replace the placeholder values with your local database configuration.

Never publish actual database credentials or session secrets.

### Step 5: Run the Application

```bash
npm start
```

Open the localhost URL displayed in the terminal using your web browser.

### Step 6: Access the System

- Register a new account to access the user dashboard.
- Use a locally configured administrator account to access administrative features.
- Submit sample lost and found reports to test the system workflow.

---

## 📁 Project Structure

The project follows a modular directory structure similar to the following:

```text
ClaimTrace/
│
├── config/
│   ├── db.js
│   └── upload.js
│
├── controllers/
│   ├── authController.js
│   ├── adminController.js
│   ├── itemController.js
│   └── notificationController.js
│
├── middleware/
│   └── adminMiddleware.js
│
├── routes/
│
├── views/
│
├── public/
│   └── uploads/
│
├── screenshots/
│
├── database/
│   └── schema.sql
│
├── .env.example
├── .gitignore
├── app.js
├── package.json
├── package-lock.json
└── README.md
```

The database directory and environment example are recommended repository additions. Exact filenames may vary depending on the project version.

---

## 🔐 Security and Privacy

ClaimTrace incorporates several security and privacy measures:

- Password hashing using bcryptjs.
- Session-based authentication.
- HTTP-only session cookies.
- Role-based access control.
- Protected administrative routes.
- Parameterized database queries.
- Separation of public and private item descriptions.
- Restricted access to confidential identification details.
- Environment variables for sensitive configuration.
- Administrative verification before item handover.

Private identification information is not displayed in the public found-item feed. This helps reduce the risk of fraudulent ownership claims.

Additional security testing and production hardening are recommended before public deployment.

---

## 🧩 Challenges and Solutions

### 1. Role-Based Authentication

**Challenge:** Ensuring that regular users and administrators access only their designated dashboards.

**Solution:** Implemented session-based authentication, role verification, and administrative middleware.

### 2. Report Approval Management

**Challenge:** Managing separate lost and found reports while maintaining a consistent administrative approval process.

**Solution:** Developed dedicated approval queues and report status management functionality.

### 3. Item Matching

**Challenge:** Connecting corresponding lost and found reports without exposing sensitive information.

**Solution:** Implemented an administrator-controlled manual matching process using relational database records.

### 4. Notification Management

**Challenge:** Providing different instructions to the item owner and finder.

**Solution:** Developed a customizable notification system that generates separate messages for both parties.

### 5. Changing Project Requirements

**Challenge:** Adapting the system to evolving supervisor requirements throughout the internship.

**Solution:** Used modular controllers, iterative development, database modifications, and functional testing to accommodate changes.

### 6. User Interface Development

**Challenge:** Creating a professional and user-friendly interface for both regular users and administrators.

**Solution:** Redesigned the application using Tailwind CSS, organized dashboards, campus-themed visuals, and consistent navigation.

---

## 🔮 Future Improvements

The following features are proposed for future development:

- AI-assisted lost and found item matching.
- Natural Language Processing for description similarity.
- Image-based item recognition.
- Automated match recommendations.
- Email and SMS notifications.
- Real-time notifications.
- Advanced search and filtering.
- Administrative analytics and reporting.
- QR code-based item identification.
- Mobile application integration.
- Multi-campus support.
- Automated testing and deployment.
- Cloud-based image storage.

These features are proposed enhancements and are not part of the current implemented system.

---

## 📚 Learning Outcomes

Through the development of ClaimTrace, I gained practical experience in:

- Full-stack web application development.
- Backend development using Node.js and Express.js.
- Relational database design and management.
- MVC-style application architecture.
- Session-based authentication.
- Role-based authorization.
- CRUD operations.
- File uploading and image management.
- Administrative workflow development.
- Notification system implementation.
- Responsive user interface development.
- Debugging and troubleshooting.
- Git and GitHub version control.
- Iterative software development.
- Translating organizational requirements into functional software solutions.

---

## 🌍 Project Impact

ClaimTrace aims to improve lost and found management by replacing fragmented manual procedures with a centralized digital platform.

The system encourages accountability, transparency, and responsible item recovery while reducing communication difficulties between item owners, finders, and administrators.

Its structured verification and return workflow helps universities and organizations maintain a more organized and trustworthy lost and found service.

---

## 👩‍💻 Developer

**Anannya Tithi**

- B.Sc. in Computer Science and Engineering (CSE)
- American International University-Bangladesh (AIUB)
- Internship Organization: BMIT Solutions Ltd.
- Project Year: 2026

---

## 🏢 Acknowledgements

This project was developed as part of my undergraduate internship at **BMIT Solutions Ltd.**

I would like to express my appreciation to my internship supervisors, mentors, and colleagues for their guidance, feedback, and support throughout the development process.

I also acknowledge the academic support provided by American International University-Bangladesh (AIUB).

---

## 📄 Usage and License

This project was developed for academic and internship purposes.

Reuse, redistribution, or commercial use of the source code is subject to applicable ownership rights and permissions from the relevant parties.

---

<div align="center">

### ClaimTrace

**Report. Connect. Recover.**

Building a more responsible and connected campus community.

Developed by **Anannya Tithi** | 2026

⭐ If you find this project useful, consider starring the repository.

</div>
