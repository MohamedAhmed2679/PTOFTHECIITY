'use client';

import { useEffect, useRef } from 'react';

export function PowerBIEmbed() {
  const embedContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Power BI Organization Embed (requires user authentication via Entra ID)
    // The actual embed token is handled by Power BI service with RLS
    // This is a placeholder for the actual embed implementation
    
    if (embedContainerRef.current) {
      embedContainerRef.current.innerHTML = `
        <div class="flex items-center justify-center h-96 bg-gray-100 rounded">
          <div class="text-center">
            <p class="text-lg font-semibold mb-2">Power BI Report Embed</p>
            <p class="text-sm text-gray-600">Organization Embed with Row-Level Security</p>
            <p class="text-xs text-gray-500 mt-4">Configure POWERBI_WORKSPACE_ID and POWERBI_REPORT_ID in .env</p>
          </div>
        </div>
      `;
    }

    // Actual implementation would use:
    // import { PowerBIEmbed as PowerBIEmbedComponent } from 'powerbi-client-react';
    // import { models } from 'powerbi-client';
    // With Org-embed, users authenticate directly via Entra ID
    // No embed token generation needed - handled by Power BI service
  }, []);

  return <div ref={embedContainerRef} className="w-full" />;
}
