"use client"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Trash2 } from "lucide-react"

interface PropertiesPanelProps {
  selectedNode: any
  onNodeUpdate: (node: any) => void
}

export function PropertiesPanel({ selectedNode, onNodeUpdate }: PropertiesPanelProps) {
  if (!selectedNode) {
    return (
      <div className="h-full p-4 flex items-center justify-center text-gray-500">
        <div className="text-center">
          <div className="text-lg font-medium mb-2">No node selected</div>
          <div className="text-sm">Select a node to edit its properties</div>
        </div>
      </div>
    )
  }

  const updateNodeData = (updates: any) => {
    const updatedNode = {
      ...selectedNode,
      data: { ...selectedNode.data, ...updates },
    }
    onNodeUpdate(updatedNode)
  }

  const renderInputProperties = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="fileName">File Name</Label>
        <Input
          id="fileName"
          value={selectedNode.data.fileName || ""}
          onChange={(e) => updateNodeData({ fileName: e.target.value })}
          placeholder="input.csv"
        />
      </div>
      <div>
        <Label htmlFor="delimiter">Delimiter</Label>
        <Select value={selectedNode.data.delimiter} onValueChange={(value) => updateNodeData({ delimiter: value })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value=",">,</SelectItem>
            <SelectItem value=";">;</SelectItem>
            <SelectItem value="\t">Tab</SelectItem>
            <SelectItem value="|">|</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center space-x-2">
        <Switch
          id="hasHeader"
          checked={selectedNode.data.hasHeader}
          onCheckedChange={(checked) => updateNodeData({ hasHeader: checked })}
        />
        <Label htmlFor="hasHeader">Has Header Row</Label>
      </div>
    </div>
  )

  const renderParsingProperties = () => (
    <div className="space-y-4">
      <div>
        <Label>Validation Rules</Label>
        <div className="space-y-2 mt-2">
          {selectedNode.data.validationRules?.map((rule: any, index: number) => (
            <div key={index} className="flex gap-2">
              <Input
                placeholder="Column name"
                value={rule.column || ""}
                onChange={(e) => {
                  const rules = [...(selectedNode.data.validationRules || [])]
                  rules[index] = { ...rule, column: e.target.value }
                  updateNodeData({ validationRules: rules })
                }}
              />
              <Select
                value={rule.type}
                onValueChange={(value) => {
                  const rules = [...(selectedNode.data.validationRules || [])]
                  rules[index] = { ...rule, type: value }
                  updateNodeData({ validationRules: rules })
                }}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="required">Required</SelectItem>
                  <SelectItem value="number">Number</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="date">Date</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const rules = selectedNode.data.validationRules?.filter((_: any, i: number) => i !== index) || []
                  updateNodeData({ validationRules: rules })
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const rules = [...(selectedNode.data.validationRules || []), { column: "", type: "required" }]
              updateNodeData({ validationRules: rules })
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Rule
          </Button>
        </div>
      </div>
    </div>
  )

  const renderFilteringProperties = () => (
    <div className="space-y-4">
      <div>
        <Label>Error Handling</Label>
        <Select
          value={selectedNode.data.errorHandling}
          onValueChange={(value) => updateNodeData({ errorHandling: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ignore">Ignore Errors</SelectItem>
            <SelectItem value="return">Return Errors</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Filter Conditions</Label>
        <div className="space-y-2 mt-2">
          {selectedNode.data.conditions?.map((condition: any, index: number) => (
            <div key={index} className="space-y-2 p-3 border rounded">
              <div className="flex gap-2">
                <Input
                  placeholder="Column"
                  value={condition.column || ""}
                  onChange={(e) => {
                    const conditions = [...(selectedNode.data.conditions || [])]
                    conditions[index] = { ...condition, column: e.target.value }
                    updateNodeData({ conditions })
                  }}
                />
                <Select
                  value={condition.operator}
                  onValueChange={(value) => {
                    const conditions = [...(selectedNode.data.conditions || [])]
                    conditions[index] = { ...condition, operator: value }
                    updateNodeData({ conditions })
                  }}
                >
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="equals">=</SelectItem>
                    <SelectItem value="not_equals">≠</SelectItem>
                    <SelectItem value="greater">{">"}</SelectItem>
                    <SelectItem value="less">{"<"}</SelectItem>
                    <SelectItem value="contains">Contains</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Value"
                  value={condition.value || ""}
                  onChange={(e) => {
                    const conditions = [...(selectedNode.data.conditions || [])]
                    conditions[index] = { ...condition, value: e.target.value }
                    updateNodeData({ conditions })
                  }}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const conditions = selectedNode.data.conditions?.filter((_: any, i: number) => i !== index) || []
                    updateNodeData({ conditions })
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const conditions = [
                ...(selectedNode.data.conditions || []),
                { column: "", operator: "equals", value: "" },
              ]
              updateNodeData({ conditions })
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Condition
          </Button>
        </div>
      </div>
    </div>
  )

  const renderAggregatingProperties = () => (
    <div className="space-y-4">
      <div>
        <Label>Group By Columns</Label>
        <Textarea
          placeholder="Enter column names separated by commas"
          value={selectedNode.data.groupBy?.join(", ") || ""}
          onChange={(e) => {
            const groupBy = e.target.value
              .split(",")
              .map((s) => s.trim())
              .filter((s) => s)
            updateNodeData({ groupBy })
          }}
        />
      </div>
      <div>
        <Label>Aggregations</Label>
        <div className="space-y-2 mt-2">
          {selectedNode.data.aggregations?.map((agg: any, index: number) => (
            <div key={index} className="flex gap-2">
              <Input
                placeholder="Column"
                value={agg.column || ""}
                onChange={(e) => {
                  const aggregations = [...(selectedNode.data.aggregations || [])]
                  aggregations[index] = { ...agg, column: e.target.value }
                  updateNodeData({ aggregations })
                }}
              />
              <Select
                value={agg.function}
                onValueChange={(value) => {
                  const aggregations = [...(selectedNode.data.aggregations || [])]
                  aggregations[index] = { ...agg, function: value }
                  updateNodeData({ aggregations })
                }}
              >
                <SelectTrigger className="w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sum">Sum</SelectItem>
                  <SelectItem value="avg">Average</SelectItem>
                  <SelectItem value="count">Count</SelectItem>
                  <SelectItem value="min">Min</SelectItem>
                  <SelectItem value="max">Max</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="As"
                value={agg.as || ""}
                onChange={(e) => {
                  const aggregations = [...(selectedNode.data.aggregations || [])]
                  aggregations[index] = { ...agg, as: e.target.value }
                  updateNodeData({ aggregations })
                }}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const aggregations = selectedNode.data.aggregations?.filter((_: any, i: number) => i !== index) || []
                  updateNodeData({ aggregations })
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const aggregations = [...(selectedNode.data.aggregations || []), { column: "", function: "sum", as: "" }]
              updateNodeData({ aggregations })
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Aggregation
          </Button>
        </div>
      </div>
    </div>
  )

  const renderConvertingProperties = () => (
    <div className="space-y-4">
      <div>
        <Label>Column Mappings</Label>
        <div className="space-y-2 mt-2">
          {selectedNode.data.mappings?.map((mapping: any, index: number) => (
            <div key={index} className="space-y-2 p-3 border rounded">
              <div className="flex gap-2">
                <Input
                  placeholder="Source Column"
                  value={mapping.source || ""}
                  onChange={(e) => {
                    const mappings = [...(selectedNode.data.mappings || [])]
                    mappings[index] = { ...mapping, source: e.target.value }
                    updateNodeData({ mappings })
                  }}
                />
                <Input
                  placeholder="Target Column"
                  value={mapping.target || ""}
                  onChange={(e) => {
                    const mappings = [...(selectedNode.data.mappings || [])]
                    mappings[index] = { ...mapping, target: e.target.value }
                    updateNodeData({ mappings })
                  }}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const mappings = selectedNode.data.mappings?.filter((_: any, i: number) => i !== index) || []
                    updateNodeData({ mappings })
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <Textarea
                placeholder="Transformation (JavaScript expression)"
                value={mapping.transform || ""}
                onChange={(e) => {
                  const mappings = [...(selectedNode.data.mappings || [])]
                  mappings[index] = { ...mapping, transform: e.target.value }
                  updateNodeData({ mappings })
                }}
              />
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const mappings = [...(selectedNode.data.mappings || []), { source: "", target: "", transform: "" }]
              updateNodeData({ mappings })
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Mapping
          </Button>
        </div>
      </div>
    </div>
  )

  const renderOutputProperties = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="outputFileName">Output File Name</Label>
        <Input
          id="outputFileName"
          value={selectedNode.data.fileName || ""}
          onChange={(e) => updateNodeData({ fileName: e.target.value })}
          placeholder="output.csv"
        />
      </div>
      <div className="flex items-center space-x-2">
        <Switch
          id="includeHeader"
          checked={selectedNode.data.includeHeader}
          onCheckedChange={(checked) => updateNodeData({ includeHeader: checked })}
        />
        <Label htmlFor="includeHeader">Include Header Row</Label>
      </div>
    </div>
  )

  const renderProperties = () => {
    switch (selectedNode.type) {
      case "input":
        return renderInputProperties()
      case "parsing":
        return renderParsingProperties()
      case "filtering":
        return renderFilteringProperties()
      case "aggregating":
        return renderAggregatingProperties()
      case "converting":
        return renderConvertingProperties()
      case "output":
        return renderOutputProperties()
      default:
        return <div>No properties available</div>
    }
  }

  return (
    <div className="h-full p-4 overflow-y-auto">
      <div className="mb-4">
        <h3 className="font-semibold text-gray-900">Properties</h3>
        <div className="text-sm text-gray-600">{selectedNode.data.label}</div>
      </div>

      <Card className="p-4">
        <div className="space-y-4">
          <div>
            <Label htmlFor="nodeLabel">Node Label</Label>
            <Input
              id="nodeLabel"
              value={selectedNode.data.label}
              onChange={(e) => updateNodeData({ label: e.target.value })}
            />
          </div>

          {renderProperties()}
        </div>
      </Card>
    </div>
  )
}
