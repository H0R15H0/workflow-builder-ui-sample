"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Bot, User } from "lucide-react"

interface AIAssistantProps {
  workflow: any
  onWorkflowUpdate: (nodes: any[]) => void
}

export function AIAssistant({ workflow, onWorkflowUpdate }: AIAssistantProps) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        'Hi! I can help you build your CSV workflow. Try asking me things like:\n\n• "Add a filter to remove empty rows"\n• "Create an aggregation to sum sales by region"\n• "Convert date format from MM/DD/YYYY to YYYY-MM-DD"',
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage = { role: "user", content: input }
    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const response = await simulateAIResponse(input, workflow)

      setMessages((prev) => [...prev, { role: "assistant", content: response.message }])

      if (response.newNodes) {
        onWorkflowUpdate([...workflow.nodes, ...response.newNodes])
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const simulateAIResponse = async (prompt: string, currentWorkflow: any) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const lowerPrompt = prompt.toLowerCase()

    if (lowerPrompt.includes("filter") && lowerPrompt.includes("empty")) {
      const newNode = {
        id: `filtering_${Date.now()}`,
        type: "filtering",
        position: { x: 300, y: 200 },
        data: {
          label: "Remove Empty Rows",
          errorHandling: "ignore",
          conditions: [{ column: "*", operator: "not_equals", value: "" }],
        },
      }

      return {
        message: "I've added a filter node to remove empty rows. The filter checks that all columns are not empty.",
        newNodes: [newNode],
      }
    }

    if (lowerPrompt.includes("aggregat") && lowerPrompt.includes("sum")) {
      const newNode = {
        id: `aggregating_${Date.now()}`,
        type: "aggregating",
        position: { x: 400, y: 200 },
        data: {
          label: "Sum by Region",
          groupBy: ["region"],
          aggregations: [{ column: "sales", function: "sum", as: "total_sales" }],
        },
      }

      return {
        message: "I've added an aggregation node that groups by region and sums the sales column.",
        newNodes: [newNode],
      }
    }

    if (lowerPrompt.includes("convert") && lowerPrompt.includes("date")) {
      const newNode = {
        id: `converting_${Date.now()}`,
        type: "converting",
        position: { x: 500, y: 200 },
        data: {
          label: "Convert Date Format",
          mappings: [
            {
              source: "date",
              target: "date",
              transform: 'new Date(value).toISOString().split("T")[0]',
            },
          ],
        },
      }

      return {
        message: "I've added a conversion node to transform date format from MM/DD/YYYY to YYYY-MM-DD.",
        newNodes: [newNode],
      }
    }

    return {
      message:
        "I can help you with:\n\n• Adding filters to clean your data\n• Creating aggregations to summarize data\n• Converting data formats\n• Setting up validation rules\n\nCould you be more specific about what you'd like to do?",
    }
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Bot className="w-5 h-5" />
          AI Assistant
        </h3>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div key={index} className={`flex gap-3 ${message.role === "user" ? "justify-end" : ""}`}>
              {message.role === "assistant" && (
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-white" />
                </div>
              )}
              <Card className={`p-3 max-w-[80%] ${message.role === "user" ? "bg-blue-50" : ""}`}>
                <div className="text-sm whitespace-pre-wrap">{message.content}</div>
              </Card>
              {message.role === "user" && (
                <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <Card className="p-3">
                <div className="text-sm text-gray-500">Thinking...</div>
              </Card>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me to help build your workflow..."
            onKeyPress={(e) => e.key === "Enter" && handleSend()}
            disabled={isLoading}
          />
          <Button onClick={handleSend} disabled={isLoading || !input.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
