import { useEffect, useState } from 'react'
import { Grid, Typography, Box, Card, CardContent, CircularProgress, Chip } from '@mui/material'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { getTrendsByDrug, detectAnomalies } from '../services/api'

const COLORS = ['#f44336', '#ff7043', '#ffa726', '#ffca28', '#66bb6a', '#42a5f5', '#ab47bc']

export default function Dashboard() {
  const [drugData, setDrugData] = useState([])
  const [anomalies, setAnomalies] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getTrendsByDrug({ jurisdiction: 'United States', fromYear: 2020, toYear: 2023 }),
      detectAnomalies({ drug: 'Fentanyl', baselineYear: 2020, currentYear: 2023, threshold: 20 }),
    ]).then(([drugsRes, anomaliesRes]) => {
      setDrugData(drugsRes.data)
      setAnomalies(anomaliesRes.data.slice(0, 5))
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
      <CircularProgress />
    </Box>
  )

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Federal overdose surveillance data · United States · 2020–2023
      </Typography>

      <Grid container spacing={3}>

        {/* Deaths by Drug */}
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Total Deaths by Drug Type (2020–2023)
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={drugData} layout="vertical">
                  <XAxis type="number" tick={{ fill: '#aaa', fontSize: 11 }}
                    tickFormatter={(v) => `${(v/1000000).toFixed(1)}M`} />
                  <YAxis type="category" dataKey="drug" width={160}
                    tick={{ fill: '#aaa', fontSize: 11 }} />
                  <Tooltip
                    formatter={(v) => [v.toLocaleString(), 'Deaths']}
                    contentStyle={{ backgroundColor: '#0d2137', border: '1px solid #333' }}
                  />
                  <Bar dataKey="totalDeaths" radius={[0, 4, 4, 0]}>
                    {drugData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Top Anomalies */}
        <Grid item xs={12} md={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Top Fentanyl Anomalies
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Jurisdictions with 20%+ increase · 2020 vs 2023
              </Typography>
              <Box mt={2}>
                {anomalies.map((a, i) => (
                  <Box key={i} sx={{
                    display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center', py: 1,
                    borderBottom: '1px solid rgba(255,255,255,0.06)'
                  }}>
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {a.jurisdiction}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {a.baselineDeaths.toLocaleString()} → {a.currentDeaths.toLocaleString()}
                      </Typography>
                    </Box>
                    <Chip
                      label={`+${a.changePercent}%`}
                      size="small"
                      sx={{
                        backgroundColor: a.changePercent > 100 ? '#f44336' : '#ffa726',
                        color: '#fff',
                        fontWeight: 700,
                      }}
                    />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

      </Grid>
    </Box>
  )
}