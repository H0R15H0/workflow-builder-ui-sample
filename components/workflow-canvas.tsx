"use client"

import type React from "react"

import { useState, useCallback, useRef } from "react"
import { WorkflowNode } from "./workflow-node"
import { ConnectionLine } from "./connection-line"
import { Button } from "@/components/ui/button"
import { ZoomIn, ZoomOut, Maximize } from "lucide-react"

interface WorkflowCanvasProps {
  workflow: {
    nodes: any[]
    connections: any[]
  }
  onWorkflowUpdate: (workflow: any) => void
  onNodeSelect: (node: any) => void
}

export function WorkflowCanvas({ workflow, onWorkflowUpdate, onNodeSelect }: WorkflowCanvasProps) {
  const [draggedNode, setDraggedNode] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [connecting, setConnecting] = useState(null)
  const canvasRef = useRef<HTMLDivElement>(null)

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const nodeType = e.dataTransfer.getData("nodeType")
      const rect = canvasRef.current?.getBoundingClientRect()

      if (rect && nodeType) {
        const x = (e.clientX - rect.left - pan.x) / zoom
        const y = (e.clientY - rect.top - pan.y) / zoom

        const newNode = {
          id: `node_${Date.now()}`,
          type: nodeType,
          position: { x, y },
          data: getDefaultNodeData(nodeType),
        }

        onWorkflowUpdate({
          ...workflow,
          nodes: [...workflow.nodes, newNode],
        })
      }
    },
    [workflow, onWorkflowUpdate, pan, zoom],
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const getDefaultNodeData = (type: string) => {
    switch (type) {
      case "input":
        return {
          label: "CSV Input",
          fileName: "",
          hasHeader: true,
          delimiter: ",",
        }
      case "parsing":
        return {
          label: "Parse Data",
          validationRules: [],
        }
      case "filtering":
        return {
          label: "Filter Data",
          errorHandling: "ignore",
          conditions: [],
        }
      case "aggregating":
        return {
          label: "Aggregate Data",
          groupBy: [],
          aggregations: [],
        }
      case "converting":
        return {
          label: "Convert Data",
          mappings: [],
        }
      case "output":
        return {
          label: "CSV Output",
          fileName: "output.csv",
          includeHeader: true,
        }
      default:
        return { label: "Node" }
    }
  }

  const handleNodeMove = (nodeId: string, position: { x: number; y: number }) => {
    const updatedNodes = workflow.nodes.map((node) => (node.id === nodeId ? { ...node, position } : node))
    onWorkflowUpdate({ ...workflow, nodes: updatedNodes })
  }

  const handleConnectionStart = (nodeId: string, outputPort: string) => {
    setConnecting({ nodeId, outputPort })
  }

  const handleConnectionEnd = (nodeId: string, inputPort: string) => {
    if (connecting && connecting.nodeId !== nodeId) {
      const newConnection = {
        id: `conn_${Date.now()}`,
        from: connecting.nodeId,
        to: nodeId,
        fromPort: connecting.outputPort,
        toPort: inputPort,
      }

      onWorkflowUpdate({
        ...workflow,
        connections: [...workflow.connections, newConnection],
      })
    }
    setConnecting(null)
  }

  return (
    <div className="relative h-full overflow-hidden bg-gray-100">
      {/* Canvas Controls */}
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <Button variant="outline" size="sm" onClick={() => setZoom(Math.min(zoom * 1.2, 2))}>
          <ZoomIn className="w-4 h-4" />
        </Button>
        <Button variant="outline" size="sm" onClick={() => setZoom(Math.max(zoom / 1.2, 0.5))}>
          <ZoomOut className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setZoom(1)
            setPan({ x: 0, y: 0 })
          }}
        >
          <Maximize className="w-4 h-4" />
        </Button>
      </div>

      {/* Canvas */}
      <div
        ref={canvasRef}
        className="w-full h-full relative"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        style={{
          transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
          transformOrigin: "0 0",
        }}
      >
        {/* Grid Background */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(to right, #e5e7eb 1px, transparent 1px),
              linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)
            `,
            backgroundSize: "20px 20px",
          }}
        />

        {/* Connections */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {workflow.connections.map((connection) => {
            const fromNode = workflow.nodes.find((n) => n.id === connection.from)
            const toNode = workflow.nodes.find((n) => n.id === connection.to)

            if (!fromNode || !toNode) return null

            return (
              <ConnectionLine
                key={connection.id}
                from={{
                  x: fromNode.position.x + 200,
                  y: fromNode.position.y + 40,
                }}
                to={{
                  x: toNode.position.x,
                  y: toNode.position.y + 40,
                }}
              />
            )
          })}
        </svg>

        {/* Nodes */}
        {workflow.nodes.map((node) => (
          <WorkflowNode
            key={node.id}
            node={node}
            onMove={handleNodeMove}
            onSelect={() => onNodeSelect(node)}
            onConnectionStart={handleConnectionStart}
            onConnectionEnd={handleConnectionEnd}
            isConnecting={connecting?.nodeId === node.id}
          />
        ))}

        {/* Empty State */}
        {workflow.nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <div className="text-lg font-medium mb-2">Start building your workflow</div>
              <div className="text-sm">Drag nodes from the palette to get started</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
