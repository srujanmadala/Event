# Step-by-Step Guide: Push Code to GitHub

## Prerequisites
- ✅ Git is installed on your computer
- ✅ GitHub account created
- ✅ Code is already committed locally (✅ Done!)

## Step 1: Create GitHub Repository

1. Go to [github.com](https://github.com) and sign in
2. Click the **"+"** icon in the top right corner
3. Select **"New repository"**
4. Fill in the details:
   - **Repository name**: `event-planning-app` (or any name you prefer)
   - **Description** (optional): "AI-powered event planning mobile application"
   - **Visibility**: Choose Public or Private
   - ⚠️ **IMPORTANT**: Do NOT check any of these boxes:
     - ❌ Add a README file
     - ❌ Add .gitignore
     - ❌ Choose a license
   (We already have these files!)
5. Click **"Create repository"**

## Step 2: Copy Repository URL

After creating the repository, GitHub will show you a page with setup instructions. 
Copy the **HTTPS URL** - it will look like:
```
https://github.com/YOUR_USERNAME/event-planning-app.git
```

## Step 3: Add Remote Repository

Open PowerShell in your project folder and run:

```powershell
# Replace YOUR_USERNAME and REPO_NAME with your actual values
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
```

**Example:**
```powershell
git remote add origin https://github.com/johndoe/event-planning-app.git
```

## Step 4: Rename Branch to Main (if needed)

```powershell
git branch -M main
```

## Step 5: Push Your Code

```powershell
git push -u origin main
```

You will be prompted to enter your GitHub credentials:
- **Username**: Your GitHub username
- **Password**: Use a **Personal Access Token** (not your GitHub password)

### How to Create Personal Access Token:

1. Go to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click "Generate new token (classic)"
3. Give it a name (e.g., "Event Planning App")
4. Select scopes: Check **"repo"** (this gives full access to repositories)
5. Click "Generate token"
6. **Copy the token immediately** (you won't see it again!)
7. Use this token as your password when pushing

## Step 6: Verify Upload

After pushing, refresh your GitHub repository page. You should see all your files!

## Complete Command Sequence

Here's the complete sequence of commands (replace with your actual repository URL):

```powershell
# Navigate to project folder (if not already there)
cd "C:\Users\Srujan Kumar\OneDrive\Desktop\P event capstone"

# Add remote repository
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git

# Rename branch to main
git branch -M main

# Push code to GitHub
git push -u origin main
```

## Troubleshooting

### Error: "remote origin already exists"
If you see this error, remove the existing remote first:
```powershell
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
```

### Error: "Authentication failed"
- Make sure you're using a Personal Access Token, not your GitHub password
- Check that the token has "repo" scope enabled

### Error: "Permission denied"
- Verify your GitHub username is correct
- Make sure the repository exists and you have access to it

### Error: "Failed to push some refs"
Try pulling first (if repository has initial files):
```powershell
git pull origin main --allow-unrelated-histories
git push -u origin main
```

## Future Updates

After the initial push, to update your code on GitHub:

```powershell
# Stage changes
git add .

# Commit changes
git commit -m "Your commit message"

# Push to GitHub
git push
```

## Quick Reference

| Command | Purpose |
|---------|---------|
| `git remote -v` | Check if remote is configured |
| `git status` | Check current git status |
| `git log` | View commit history |
| `git push` | Push code to GitHub |
| `git pull` | Pull latest code from GitHub |

---

**Need Help?** If you encounter any issues, check the error message and refer to the troubleshooting section above.

