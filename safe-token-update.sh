#!/bin/bash

# Safe script to add getAuthToken import and replace token calls
# This script ONLY adds lines, never removes them

echo "🔧 Updating files to use getAuthToken utility..."

# Find all TypeScript/TSX files in protected directory
find /Users/saurabhjain/Desktop/campusconnect/admin-web/src/app/\(protected\) -type f \( -name "*.tsx" -o -name "*.ts" \) | while read file; do
    # Check if file contains localStorage.getItem with token
    if grep -q 'localStorage\.getItem.*token' "$file"; then
        echo "📝 Processing: $(basename $file)"
        
        # Check if import already exists
        if ! grep -q 'import.*getAuthToken.*from.*@/lib/auth-token' "$file"; then
            # Find the last import line number
            last_import_line=$(grep -n '^import' "$file" | tail -1 | cut -d: -f1)
            
            if [ -n "$last_import_line" ]; then
                # Add import after the last import
                sed -i '' "${last_import_line}a\\
import { getAuthToken } from \"@/lib/auth-token\"
" "$file"
                echo "  ✓ Added import"
            fi
        fi
        
        # Replace token calls (using perl for better regex support)
        perl -i -pe 's/localStorage\.getItem\(["'\'']token["'\'']\)/getAuthToken()/g' "$file"
        perl -i -pe 's/localStorage\.getItem\(["'\'']access_token["'\'']\)/getAuthToken()/g' "$file"
        
        echo "  ✓ Updated token calls in: $(basename $file)"
    fi
done

echo ""
echo "✅ All files updated successfully!"
