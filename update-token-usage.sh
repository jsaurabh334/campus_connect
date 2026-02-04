#!/bin/bash

# Script to update all protected pages to use the new getAuthToken utility

# Find all TypeScript/TSX files in the protected directory
find /Users/saurabhjain/Desktop/campusconnect/admin-web/src/app/\(protected\) -type f \( -name "*.tsx" -o -name "*.ts" \) | while read file; do
    # Check if file contains localStorage.getItem("token") or localStorage.getItem('token')
    if grep -q 'localStorage\.getItem.*token' "$file"; then
        echo "Processing: $file"
        
        # Check if import already exists
        if ! grep -q 'import.*getAuthToken.*from.*@/lib/auth-token' "$file"; then
            # Add import after the last import statement
            sed -i '' '/^import/a\
import { getAuthToken } from "@/lib/auth-token"
' "$file"
        fi
        
        # Replace localStorage.getItem("token") with getAuthToken()
        sed -i '' 's/localStorage\.getItem("token")/getAuthToken()/g' "$file"
        sed -i '' "s/localStorage\.getItem('token')/getAuthToken()/g" "$file"
        
        # Replace localStorage.getItem("access_token") with getAuthToken()
        sed -i '' 's/localStorage\.getItem("access_token")/getAuthToken()/g' "$file"
        sed -i '' "s/localStorage\.getItem('access_token')/getAuthToken()/g" "$file"
        
        echo "✓ Updated: $file"
    fi
done

echo ""
echo "✅ All files updated to use getAuthToken()"
