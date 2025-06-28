"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, Filter, BarChart3, RefreshCw, Download, Circle, Play } from "lucide-react"

interface WorkflowNodeProps {
  node: any
  onMove: (nodeId: string, position: { x: number; y: number }) => void
  onSelect: () => void
  onConnectionStart: (nodeId: string, port: string) => void
  onConnectionEnd: (nodeId: string, port: string) => void
  isConnecting: boolean
}

export function WorkflowNode({
  node,
  onMove,
  onSelect,
  onConnectionStart,
  onConnectionEnd,
  isConnecting,
}: WorkflowNodeProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

  const getNodeIcon = (type: string) => {
    switch (type) {
      case "input":
        return <FileText className="w-4 h-4" />
      case "parsing":
        return <Play className="w-4 h-4" />
      case "filtering":
        return <Filter className="w-4 h-4" />
      case "aggregating":
        return <BarChart3 className="w-4 h-4" />
      case "converting":
        return <RefreshCw className="w-4 h-4" />
      case "output":
        return <Download className="w-4 h-4" />
      default:
        return <Circle className="w-4 h-4" />
    }
  }

  const getNodeColor = (type: string) => {
    switch (type) {
      case "input":
        return "bg-blue-500"
      case "parsing":
        return "bg-green-500"
      case "filtering":
        return "bg-yellow-500"
      case "aggregating":
        return "bg-purple-500"
      case "converting":
        return "bg-orange-500"
      case "output":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget || (e.target as HTMLElement).closest(".node-header")) {
      setIsDragging(true)
      setDragStart({
        x: e.clientX - node.position.x,
        y: e.clientY - node.position.y,
      })
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      onMove(node.id, {
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      })
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const hasInputs = !["input"].includes(node.type)
  const hasOutputs = !["output"].includes(node.type)

  return (
    <div
      className="absolute"
      style={{
        left: node.position.x,
        top: node.position.y,
        cursor: isDragging ? "grabbing" : "grab",
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <Card
        className={`w-48 shadow-lg border-2 ${isConnecting ? "border-blue-400" : "border-gray-200"} hover:border-gray-300 transition-colors`}
      >
        {/* Input Ports */}
        {hasInputs && (
          <div className="absolute -left-2 top-1/2 transform -translate-y-1/2">
            <div
              className="w-4 h-4 bg-gray-400 rounded-full border-2 border-white cursor-pointer hover:bg-gray-600"
              onClick={() => onConnectionEnd(node.id, "input")}
            />
          </div>
        )}

        {/* Output Ports */}
        {hasOutputs && (
          <div className="absolute -right-2 top-1/2 transform -translate-y-1/2">
            <div
              className="w-4 h-4 bg-gray-400 rounded-full border-2 border-white cursor-pointer hover:bg-gray-600"
              onClick={() => onConnectionStart(node.id, "output")}
            />
          </div>
        )}

        <div className="p-3" onClick={onSelect}>
          {/* Header */}
          <div className="node-header flex items-center gap-2 mb-2">
            <div
              className={`w-8 h-8 rounded-lg ${getNodeColor(node.type)} flex items-center justify-center text-white`}
            >
              {getNodeIcon(node.type)}
            </div>
            <div className="flex-1">
              <div className="font-medium text-sm text-gray-900">{node.data.label}</div>
              <Badge variant="secondary" className="text-xs">
                {node.type}
              </Badge>
            </div>
          </div>

          {/* Content */}
          <div className="text-xs text-gray-600">
            {node.type === "input" && (
              <div>
                <div>File: {node.data.fileName || "Not set"}</div>
                <div>Delimiter: {node.data.delimiter}</div>
              </div>
            )}
            {node.type === "filtering" && (
              <div>
                <div>Error handling: {node.data.errorHandling}</div>
                <div>Conditions: {node.data.conditions?.length || 0}</div>
              </div>
            )}
            {node.type === "aggregating" && (
              <div>
                <div>Group by: {node.data.groupBy?.length || 0} fields</div>
                <div>Aggregations: {node.data.aggregations?.length || 0}</div>
              </div>
            )}
            {node.type === "converting" && (
              <div>
                <div>Mappings: {node.data.mappings?.length || 0}</div>
              </div>
            )}
            {node.type === "output" && (
              <div>
                <div>File: {node.data.fileName}</div>
                <div>Include header: {node.data.includeHeader ? "Yes" : "No"}</div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
