"use client"

import { useState, useCallback } from "react"
import { ReactFlow, Background, Controls, MiniMap, useNodesState, useEdgesState, addEdge } from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { NodePalette } from "@/components/node-palette"
import { PropertiesPanel } from "@/components/properties-panel"
import { AIAssistant } from "@/components/ai-assistant"
import { CodeGenerator } from "@/components/code-generator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Play, Save, Download } from "lucide-react"
import { InputNode } from "@/components/nodes/input-node"
import { ParsingNode } from "@/components/nodes/parsing-node"
import { FilteringNode } from "@/components/nodes/filtering-node"
import { AggregatingNode } from "@/components/nodes/aggregating-node"
import { ConvertingNode } from "@/components/nodes/converting-node"
import { OutputNode } from "@/components/nodes/output-node"

const nodeTypes = {
  input: InputNode,
  parsing: ParsingNode,
  filtering: FilteringNode,
  aggregating: AggregatingNode,
  converting: ConvertingNode,
  output: OutputNode,
}

const initialNodes = []
const initialEdges = []

export default function WorkflowBuilder() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [selectedNode, setSelectedNode] = useState(null)
  const [generatedCode, setGeneratedCode] = useState("")

  const onConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), [setEdges])

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node)
  }, [])

  const onDragOver = useCallback((event) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = "move"
  }, [])

  const onDrop = useCallback(
    (event) => {
      event.preventDefault()

      const type = event.dataTransfer.getData("application/reactflow")
      if (typeof type === "undefined" || !type) {
        return
      }

      const position = {
        x: event.clientX - 250,
        y: event.clientY - 100,
      }

      const newNode = {
        id: `${type}_${Date.now()}`,
        type,
        position,
        data: getDefaultNodeData(type),
      }

      setNodes((nds) => nds.concat(newNode))
    },
    [setNodes],
  )

  const getDefaultNodeData = (type) => {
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

  const handleNodeUpdate = useCallback(
    (updatedNode) => {
      setNodes((nds) => nds.map((node) => (node.id === updatedNode.id ? updatedNode : node)))
      setSelectedNode(updatedNode)
    },
    [setNodes],
  )

  const handleWorkflowUpdate = useCallback(
    (newNodes) => {
      setNodes(newNodes)
    },
    [setNodes],
  )

  const workflow = { nodes, edges }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">CSV Workflow Builder</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
            <Button variant="outline" size="sm">
              <Play className="w-4 h-4 mr-2" />
              Generate Code
            </Button>
            <Button size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Sidebar - Node Palette */}
        <div className="w-64 bg-white border-r border-gray-200">
          <NodePalette />
        </div>

        {/* Center - Workflow Canvas */}
        <div className="flex-1 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            fitView
            className="bg-gray-100"
          >
            <Background color="#e5e7eb" gap={20} />
            <Controls />
            <MiniMap
              nodeColor={(node) => {
                switch (node.type) {
                  case "input":
                    return "#3b82f6"
                  case "parsing":
                    return "#10b981"
                  case "filtering":
                    return "#f59e0b"
                  case "aggregating":
                    return "#8b5cf6"
                  case "converting":
                    return "#f97316"
                  case "output":
                    return "#ef4444"
                  default:
                    return "#6b7280"
                }
              }}
              className="bg-white"
            />
          </ReactFlow>
        </div>

        {/* Right Sidebar - Properties & AI */}
        <div className="w-80 bg-white border-l border-gray-200">
          <Tabs defaultValue="properties" className="h-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="properties">Properties</TabsTrigger>
              <TabsTrigger value="ai">AI Assistant</TabsTrigger>
              <TabsTrigger value="code">Code</TabsTrigger>
            </TabsList>

            <TabsContent value="properties" className="h-full p-0">
              <PropertiesPanel selectedNode={selectedNode} onNodeUpdate={handleNodeUpdate} />
            </TabsContent>

            <TabsContent value="ai" className="h-full p-0">
              <AIAssistant workflow={workflow} onWorkflowUpdate={handleWorkflowUpdate} />
            </TabsContent>

            <TabsContent value="code" className="h-full p-0">
              <CodeGenerator workflow={workflow} generatedCode={generatedCode} onCodeGenerate={setGeneratedCode} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
