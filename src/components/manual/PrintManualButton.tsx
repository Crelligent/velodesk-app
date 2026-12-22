'use client'

import React from 'react'
import { Printer } from 'lucide-react'

export function PrintManualButton() {
    return (
        <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-[#0F172A] hover:bg-[#1E293B] text-white transition shadow-xs"
        >
            <Printer size={14} />
            Save Brochure as PDF
        </button>
    )
}
