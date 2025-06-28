"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, Filter, BarChart3, RefreshCw, Download, Play } from "lucide-react"

const nodeTypes = [
  {
    type: "input",
    label: "CSV Input",
    description: "Load CSV data as workflow input",
    icon: <FileText className="w-5 h-5" />,
    color: "bg-blue-500",
  },
  {
    type: "parsing",
    label: "Parse Data",
    description: "Validate and parse input data",
    icon: <Play className="w-5 h-5" />,
    color: "bg-green-500",
  },
  {
    type: "filtering",
    label: "Filter Data",
    description: "Filter rows and handle errors",
    icon: <Filter className="w-5 h-5" />,
    color: "bg-yellow-500",
  },
  {
    type: "aggregating",
    label: "Aggregate Data",
    description: "Group and aggregate multiple rows",
    icon: <BarChart3 className="w-5 h-5" />,
    color: "bg-purple-500",
  },
  {
    type: "converting",
    label: "Convert Data",
    description: "Transform data to different format",
    icon: <RefreshCw className="w-5 h-5" />,
    color: "bg-orange-500",
  },
  {
    type: "output",
    label: "CSV Output",
    description: "Export processed data as CSV",
    icon: <Download className="w-5 h-5" />,
    color: "bg-red-500",
  },
]

export function NodePalette() {
  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData("application/reactflow", nodeType)
    event.dataTransfer.effectAllowed = "move"
  }

  return (
    <div className="h-full p-4">
      <h3 className="font-semibold text-gray-900 mb-4">Node Palette</h3>

      <div className="space-y-3">
        {nodeTypes.map((nodeType) => (
          <Card
            key={nodeType.type}
            className="p-3 cursor-grab hover:shadow-md transition-shadow border border-gray-200"
            draggable
            onDragStart={(event) => onDragStart(event, nodeType.type)}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-lg ${nodeType.color} flex items-center justify-center text-white flex-shrink-0`}
              >
                {nodeType.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm text-gray-900 mb-1">{nodeType.label}</div>
                <div className="text-xs text-gray-600 mb-2">{nodeType.description}</div>
                <Badge variant="outline" className="text-xs">
                  {nodeType.type}
                </Badge>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-6 p-3 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-sm text-gray-900 mb-2">How to use</h4>
        <div className="text-xs text-gray-600 space-y-1">
          <div>• Drag nodes to the canvas</div>
          <div>• Connect nodes by dragging from handles</div>
          <div>• Configure nodes in the properties panel</div>
          <div>• Use AI assistant for help</div>
        </div>
      </div>
    </div>
  )
}
