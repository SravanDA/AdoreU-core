"use client"

import { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { getGalaxyClients, GalaxyClient } from "../actions/galaxy.actions"
import ReactECharts from "echarts-for-react"

// -- Helper Constants & Types --

// AdoreU Appointment Card Colors (Mapped to Apple System Colors for a minimal, premium aesthetic)
const ORB_COLORS = {
  hub: '#ffffff',      // Pure White (Center)
  healthy: '#30D158',  // Apple System Green / Emerald
  active: '#0A84FF',   // Apple System Blue / Sky
  at_risk: '#FF9F0A',  // Apple System Orange / Amber
  overdue: '#FF453A',  // Apple System Red / Rose
  lost: '#8E8E93'      // Apple System Gray
}

// -- Main Component --

export function ClientGalaxy() {
  const [clients, setClients] = useState<GalaxyClient[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // 1. Fetch Data
  useEffect(() => {
    let mounted = true
    getGalaxyClients().then(data => {
      if (mounted) {
        setClients(data)
        setLoading(false)
      }
    })
    return () => { mounted = false }
  }, [])

  // 2. Prepare ECharts Option
  const option = useMemo(() => {
    if (clients.length === 0) return {}

    const nodes: any[] = []
    const links: any[] = []

    // Hub Node
    nodes.push({
      id: "hub",
      name: "The Salon",
      symbolSize: 80,
      itemStyle: {
        color: {
          type: 'radial',
          x: 0.35,
          y: 0.35,
          r: 0.65,
          colorStops: [
            { offset: 0, color: '#ffffff' },
            { offset: 1, color: '#e5e7eb' } // Very subtle shading for 3D effect
          ]
        },
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        shadowBlur: 0, // No glow
      },
      isHub: true,
      category: 0
    })

    const maxVisits = Math.max(...clients.map(c => c.totalVisits), 1)
    const maxLTV = Math.max(...clients.map(c => c.lifetimeValue), 1)

    clients.forEach(client => {
      // VISUAL COMMUNICATION P0: Size based on services obtained (visits)
      // Exponential/curved scaling so 0-1 visits are very small, and high visits are clearly larger
      const visitRatio = client.totalVisits / maxVisits
      const size = 6 + (Math.pow(visitRatio, 0.7) * 45) // Scale from 6 (tiny) to 51 (large)
      
      const color = ORB_COLORS[client.relationshipHealth as keyof typeof ORB_COLORS] || ORB_COLORS.active

      // Calculate opacity based on recency
      let opacity = 0.9
      if (client.lastVisitDate) {
        const lastVisit = new Date(client.lastVisitDate)
        const daysSince = Math.floor((Date.now() - lastVisit.getTime()) / (1000 * 60 * 60 * 24))
        opacity = Math.max(0.3, 1 - (daysSince / 180))
      }

      nodes.push({
        id: client.id,
        name: client.fullName,
        symbolSize: size,
        itemStyle: {
          color: {
            type: 'radial',
            x: 0.3,
            y: 0.3,
            r: 0.7,
            colorStops: [
              { offset: 0, color: '#ffffff' }, // Highlight top left
              { offset: 1, color: color } // Base color at the edge
            ]
          },
          borderColor: 'rgba(255, 255, 255, 0.1)',
          borderWidth: 1,
          shadowBlur: 0, // No AI slop glow
        },
        clientData: client,
        isHub: false
      })

      // Distance mapping logic: higher visits -> closer to center
      let idealDistance = 150 + ((1 - visitRatio) * 600) 
      if (client.relationshipHealth === 'at_risk') idealDistance *= 1.2
      if (client.relationshipHealth === 'overdue') idealDistance *= 1.5
      if (client.relationshipHealth === 'lost') idealDistance *= 2.0

      // Link to hub to pull them in
      // VISUAL COMMUNICATION P1: Make them feel related to the salon
      links.push({
        source: client.id,
        target: "hub",
        lineStyle: { 
          opacity: 0.1, 
          color: 'rgba(255, 255, 255, 0.3)', // Clean, ultra-thin grey/white lines
          width: 0.5,
          curveness: 0.2 // Smooth arcs
        },
        value: idealDistance,
        isNetwork: false
      })
    })

    // Network Links (visible)
    const networksMap = new Map<string, string[]>()
    clients.forEach(c => {
      c.networkIds.forEach(nid => {
        if (!networksMap.has(nid)) networksMap.set(nid, [])
        networksMap.get(nid)!.push(c.id)
      })
    })

    networksMap.forEach((members) => {
      for (let i = 0; i < members.length; i++) {
        for (let j = i + 1; j < members.length; j++) {
          links.push({
            source: members[i],
            target: members[j],
            value: 80, 
            lineStyle: {
              color: 'rgba(255, 255, 255, 0.2)',
              width: 1.5,
              curveness: 0.2 // Beautiful curved edges
            },
            isNetwork: true
          })
        }
      }
    })

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: '#1f2023', // adu-surface
        borderColor: '#373a3f', // adu-border
        textStyle: { color: '#f3f4f6' }, // adu-text
        padding: [12, 16],
        borderRadius: 12,
        extraCssText: 'box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);',
        formatter: (params: any) => {
          if (params.dataType === 'edge') return ''
          const node = params.data
          if (node.isHub) {
            return `<div style="font-weight:600;font-size:14px;display:flex;align-items:center;gap:8px;">
                      <div style="width:10px;height:10px;border-radius:50%;background:${node.itemStyle.color}"></div>
                      ${node.name}
                    </div>`
          }

          const client = node.clientData as GalaxyClient
          const healthFormat = client.relationshipHealth.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
          const ltvStr = client.lifetimeValue.toLocaleString()
          const lastVisit = client.lastVisitDate ? new Date(client.lastVisitDate).toLocaleDateString() : 'Never'
          const vipTag = client.isVip ? '<span style="font-size:10px;background:rgba(217,249,157,0.1);color:#d9f99d;padding:2px 6px;border-radius:4px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;margin-left:8px;">VIP</span>' : ''

          return `
            <div style="min-width: 200px;">
              <div style="display:flex;align-items:center;margin-bottom:12px;">
                <div style="width:10px;height:10px;border-radius:50%;background:${node.itemStyle.color};margin-right:8px;"></div>
                <span style="font-weight:600;font-size:14px;">${node.name}</span>
                ${vipTag}
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 16px;">
                <div style="display:flex;flex-direction:column;">
                  <span style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#9ca3af;font-weight:600;">Status</span>
                  <span style="font-size:12px;color:#d1d5db;">${healthFormat}</span>
                </div>
                <div style="display:flex;flex-direction:column;">
                  <span style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#9ca3af;font-weight:600;">LTV</span>
                  <span style="font-size:12px;color:#d1d5db;font-family:monospace;">₹${ltvStr}</span>
                </div>
                <div style="display:flex;flex-direction:column;">
                  <span style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#9ca3af;font-weight:600;">Visits</span>
                  <span style="font-size:12px;color:#d1d5db;">${client.totalVisits}</span>
                </div>
                <div style="display:flex;flex-direction:column;">
                  <span style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#9ca3af;font-weight:600;">Last Visit</span>
                  <span style="font-size:12px;color:#d1d5db;">${lastVisit}</span>
                </div>
              </div>
              <div style="margin-top:12px;padding-top:8px;border-top:1px solid #373a3f;font-size:10px;color:#9ca3af;font-weight:500;">
                Click to open profile
              </div>
            </div>
          `
        }
      },
      animationDurationUpdate: 1500,
      animationEasingUpdate: 'quinticInOut',
      series: [
        {
          type: 'graph',
          layout: 'force',
          data: nodes,
          links: links,
          roam: true,
          label: {
            show: false, // Ensure base label is off
          },
          emphasis: {
            focus: 'adjacency',
            label: {
              show: false 
            },
            lineStyle: {
              width: 1.5,
              opacity: 0.3,
              color: '#ffffff'
            },
            itemStyle: {
              color: 'inherit',
              borderColor: '#ffffff',
              borderWidth: 1.5,
              shadowBlur: 0, // No glow on hover
            }
          },
          force: {
            repulsion: 300,       // Lowered repulsion to allow them to cluster a bit more organically
            gravity: 0.02,        // Weak central gravity
            edgeLength: [50, 800], // ECharts linearly maps link.value to this distance range
            friction: 0.05,       // Very low friction makes the layout engine run longer, feeling "alive" and moving slightly for a long time
            layoutAnimation: true
          },
          // Echarts supports dragging nodes natively
          draggable: true
        }
      ]
    }
  }, [clients])

  if (loading) {
    return (
      <div className="flex-1 w-full h-full flex items-center justify-center bg-adu-background">
        <div className="w-6 h-6 rounded-full border-2 border-adu-neon border-t-transparent animate-spin" />
      </div>
    )
  }

  // Summary calculations
  const total = clients.length
  const healthy = clients.filter(c => c.relationshipHealth === 'healthy' || c.relationshipHealth === 'active').length
  const atRisk = clients.filter(c => c.relationshipHealth === 'at_risk').length
  const lost = clients.filter(c => c.relationshipHealth === 'overdue' || c.relationshipHealth === 'lost').length
  const totalLtv = clients.reduce((sum, c) => sum + c.lifetimeValue, 0)

  return (
    <div 
      className="relative flex-1 w-full h-full flex flex-col min-h-0 overflow-hidden"
      style={{
        backgroundColor: '#0a0a0c', // Slightly darker than standard background
        backgroundImage: `
          linear-gradient(to right, rgba(255, 255, 255, 0.06) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(255, 255, 255, 0.06) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
      }}
    >
      
      <div className="absolute top-6 left-6 flex flex-col gap-1 pointer-events-none z-10 mix-blend-screen">
        <h1 className="text-2xl font-medium tracking-tight text-white/90">Client Map</h1>
        <p className="text-sm text-white/50 tracking-wide font-light">Visualize client relationships and health</p>
      </div>

      {/* Apple-style frosted glass top metrics */}
      <div className="absolute top-6 right-6 flex gap-4 pointer-events-none z-10">
        <div className="flex bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-2xl items-center divide-x divide-white/10">
          <div className="flex flex-col px-4">
            <span className="text-[10px] uppercase tracking-widest text-adu-text-muted font-bold">Total Clients</span>
            <span className="text-sm font-medium text-adu-text">{total}</span>
          </div>
          <div className="flex flex-col px-4">
            <span className="text-[10px] uppercase tracking-widest text-adu-text-muted font-bold">Healthy</span>
            <span className="text-sm font-medium text-emerald-500">{healthy}</span>
          </div>
          <div className="flex flex-col px-4">
            <span className="text-[10px] uppercase tracking-widest text-adu-text-muted font-bold">At Risk</span>
            <span className="text-sm font-medium text-amber-500">{atRisk}</span>
          </div>
          <div className="flex flex-col px-4">
            <span className="text-[10px] uppercase tracking-widest text-adu-text-muted font-bold">Lost</span>
            <span className="text-sm font-medium text-red-500">{lost}</span>
          </div>
        </div>
      </div>

      {/* ECharts Instance */}
      <div className="absolute inset-0 z-0">
        <ReactECharts 
          option={option} 
          style={{ height: '100%', width: '100%' }}
          opts={{ renderer: 'canvas' }}
          onEvents={{
            'click': (params: any) => {
              if (params.dataType === 'node' && !params.data.isHub) {
                router.push('/customers/' + params.data.id)
              }
            }
          }}
        />
      </div>

      {/* Legend */}
      <div className="absolute bottom-6 left-6 pointer-events-none z-10">
        <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl p-5 shadow-2xl w-64 pointer-events-auto">
          <span className="text-[10px] uppercase tracking-widest text-white/50 font-bold block mb-3">Map Legend</span>
          
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] text-white/80 font-medium">Size = Lifetime Value</span>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full border border-white/20" />
                <div className="w-3 h-3 rounded-full border border-white/20" />
                <div className="w-4 h-4 rounded-full border border-white/20" />
                <span className="text-[10px] text-white/50 ml-1">Small to High</span>
              </div>
            </div>
            
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] text-white/80 font-medium">Distance = Recency</span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-white/50">Core = Regular</span>
                <span className="text-[10px] text-white/30 mx-1">→</span>
                <span className="text-[10px] text-white/50">Edge = Absent</span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] text-white/80 font-medium">Links = Networks</span>
              <div className="flex items-center gap-2">
                 <div className="w-8 h-px bg-white/20" />
                <span className="text-[10px] text-white/50">Family/Referral Ties</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-white/10">
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full border border-white/10" style={{ background: `radial-gradient(circle at 30% 30%, ${ORB_COLORS.healthy}, transparent)` }} /><span className="text-[10px] text-white/60">Healthy</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full border border-white/10" style={{ background: `radial-gradient(circle at 30% 30%, ${ORB_COLORS.active}, transparent)` }} /><span className="text-[10px] text-white/60">Active</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full border border-white/10" style={{ background: `radial-gradient(circle at 30% 30%, ${ORB_COLORS.at_risk}, transparent)` }} /><span className="text-[10px] text-white/60">At Risk</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full border border-white/10" style={{ background: `radial-gradient(circle at 30% 30%, ${ORB_COLORS.overdue}, transparent)` }} /><span className="text-[10px] text-white/60">Overdue</span></div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full border border-white/10" style={{ background: `radial-gradient(circle at 30% 30%, ${ORB_COLORS.lost}, transparent)` }} /><span className="text-[10px] text-white/60">Lost</span></div>
            </div>
          </div>
        </div>
      </div>
      
    </div>
  )
}

