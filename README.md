Setup Instructions

1) How to run both backend and frontend apps
install docker 
docker compose up --build 

2) .env setup (JWT secrets, DB config)
Keep everything as is, docker will build everything

Architecture Overview
1) NX monorepo layout and rationale
Developed the api s in the API folder and Angular in the dashboard folder. 

2) Explanation of shared libraries/modules
Kept everything separate because of lack of time, I understand the advantages of code DRYness and cleanliness. 

Data Model Explanation
● Describe schema and include ERD/diagram

Users
{
    id(PK),
    email,
    password,
    name,
    permission_type,
    organization,
    createdAt,
    updatedAt
}

Tasks
{
    id(PK),
    title,
    description,
    status,
    type,
    user_id,
    permission_type,
    organization,
    createdAt,
    updatedAt
}

Permission
{
    permission_type: Admin | Owner | Viewer
}


Access Control Implementation
1) How roles, permissions, and organization hierarchy work
The user can view tasks if -- the tasks are within the same organization as them 
                            AND
                              are of the same permission level as them
Also, there is a simple hierarchy with Admin >> Owner >> Viewer
This means anything that can be accessed by the Owner can be viwed by the Admin as well 
and same applies to Owner and Viewer

2) How JWT auth integrates with access control
In the payload of the JWT--the claims part of the token we keep the permissions level of "role" and the 
organization that the user belongs to. This serves as the two data points we need to have to 
determine access control. We only show tasks of the same organization and at or lower permission level 

API Docs

HTTP REST API documents

● Endpoint list with sample requests/responses

**Authentication**
POST /api/auth/register {
    email,
    password,
    name,
    permission_type,
    organization
} --> {
    message,
    token,
    user
}

POST /api/auth/login {
    email, 
    password
} --> {
    message,
    token,
    user
}

GET /api/tasks --> {
    tasks: Task[]
}

POST /api/tasks {
    title,
    description,
    status,
    type
} --> {
    message,
    task
}

PUT /api/tasks/:id {
    title,
    description,
    status,
    type
} --> {
    message,
    task
}

DELETE /api/tasks/:id --> {
    message
}

GET /api/audit-logs --> {
    logs: AuditLog[]
}

Future Considerations
● Advanced role delegation --> roles and permissions are not well organised 
right now in the sense that we have no way for a admin to add a new permission 
to a role. This should be taken up in the future, eg allow Owner to view IT deparent
tasks in so and so scenario. Permissions table can be used for this. 


● Production-ready security: JWT refresh tokens, CSRF protection, RBAC caching
We have not implemented JWT refresh tokens which calls into question how secure
the app is. keeping the JWT token's time to live short is one the standard security 
meassures that should be taken.  



● Scaling permission checks efficiently
As I mentioned, an admin user should be able to add arbitrary permissions and this should
be doable from the UI itself. 