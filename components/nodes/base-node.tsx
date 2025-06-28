"use client"

import type React from "react"

import { Handle, Position } from "@xyflow/react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface BaseNodeProps {
  data: any
  type: string
  icon: React.ReactNode
  color: string
  hasInputs?: boolean
  hasOutputs?: boolean
  children?: React.ReactNode
}

export function BaseNode({ data, type, icon, color, hasInputs = true, hasOutputs = true, children }: BaseNodeProps) {
  return (
    <Card className="w-48 shadow-lg border-2 border-gray-200 hover:border-gray-300 transition-colors">
      {hasInputs && (
        <Handle type="target" position={Position.Left} className="w-3 h-3 !bg-gray-400 border-2 border-white" />
      )}

      {hasOutputs && (
        <Handle type="source" position={Position.Right} className="w-3 h-3 !bg-gray-400 border-2 border-white" />
      )}

      <div className="p-3">
        {/* Header */}
        <div className="flex items-center gap-2 mb-2">
          <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center text-white`}>{icon}</div>
          <div className="flex-1">
            <div className="font-medium text-sm text-gray-900">{data.label}</div>
            <Badge variant="secondary" className="text-xs">
              {type}
            </Badge>
          </div>
        </div>

        {/* Content */}
        <div className="text-xs text-gray-600">{children}</div>
      </div>
    </Card>
  )
}
