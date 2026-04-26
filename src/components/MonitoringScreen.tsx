

import { useState, useEffect } from 'react';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';

import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

import { Button } from './ui/button';

import { Home, Plug, Activity, Zap, Battery, Loader2, RefreshCw, Power, TrendingUp } from 'lucide-react';



import { auth, db } from '../utils/firebase/firebase-init';

import { onAuthStateChanged, User } from 'firebase/auth';

import {

  collection,

  doc,

  getDoc,

  getDocs,

  Timestamp,

  DocumentData,

  query,

  orderBy,

  limit

} from 'firebase/firestore';

import {

  LineChart,

  Line,

  XAxis,

  YAxis,

  CartesianGrid,

  Tooltip,

  ResponsiveContainer,

} from 'recharts';



interface Appliance {

  id: string;

  name: string;

  type: string;

  relay_status: 'on' | 'off';

}



interface ReadingData extends DocumentData {

  power?: number;

  voltage?: number;

  current?: number;

  energy?: number;

  timestamp?: Timestamp;

}



interface ChartPoint {

  time: string;

  power: number;

  voltage: number;

}



interface BatteryStatus extends DocumentData {

  percent?: number;

  timestamp?: Timestamp;

}



export function MonitoringScreen() {

  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [activeTab, setActiveTab] = useState('mainline');

  const [appliances, setAppliances] = useState<Appliance[]>([]);

  const [selectedAppliance, setSelectedAppliance] = useState<Appliance | null>(null);

  const [liveData, setLiveData] = useState<ReadingData | null>(null);

  const [chartData, setChartData] = useState<ChartPoint[]>([]);

  const [batteryStatus, setBatteryStatus] = useState<BatteryStatus | null>(null);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);



  useEffect(() => {

    const unsubscribe = onAuthStateChanged(auth, (user) => setCurrentUser(user));

    return () => unsubscribe();

  }, []);



  useEffect(() => {

    if (!currentUser) return;

    const fetchAppliances = async () => {

      try {

        const snapshot = await getDocs(collection(db, 'users', currentUser.uid, 'appliances'));

        const apps: Appliance[] = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Appliance));

        setAppliances(apps);

        if (apps.length > 0 && !selectedAppliance) setSelectedAppliance(apps[0]);

      } catch (error) { console.error('Error loading appliances:', error); }

    };

    fetchAppliances();

  }, [currentUser]);



  useEffect(() => {

    const fetchBattery = async () => {

      try {

        if (!currentUser) return;

        const docSnap = await getDoc(doc(db, 'config', 'battery_status'));

        if (docSnap.exists()) setBatteryStatus(docSnap.data() as BatteryStatus);

      } catch (error) { console.error('Error loading battery:', error); }

    };

    fetchBattery();

  }, [currentUser]);



  useEffect(() => {

    if (!currentUser) return;

    setLoading(true);

    setChartData([]);

    setLiveData(null);

    let isMounted = true;



    const fetchData = async (isInitialLoad = false) => {

      if (!isMounted) return;

      if (!isInitialLoad) setRefreshing(true);

      let liveDocRef: any;

      let historyColRef: any;



      if (activeTab === 'mainline') {

        liveDocRef    = doc(db, 'users', currentUser.uid, 'status', 'hardware');

        historyColRef = collection(db, 'users', currentUser.uid, 'mainline_readings');

      } else if (activeTab === 'appliance' && selectedAppliance) {

        liveDocRef    = doc(db, 'users', currentUser.uid, 'appliances', selectedAppliance.id, 'data', 'live');

        historyColRef = collection(db, 'users', currentUser.uid, 'appliances', selectedAppliance.id, 'readings');

      } else {

        setLoading(false);

        return;

      }



      try {

        const docSnap = await getDoc(liveDocRef);

        if (docSnap.exists()) {

          const data = docSnap.data() as ReadingData;

          setLiveData(data);

          if (!isInitialLoad && data.timestamp && data.power !== undefined) {

            const timeStr = formatTimestamp(data.timestamp);

            if (timeStr)

              setChartData(prev => [...prev, { time: timeStr, power: data.power || 0, voltage: data.voltage || 0 }].slice(-30));

          }

        }

        if (isInitialLoad) {

          const historySnap = await getDocs(query(historyColRef, orderBy('timestamp', 'desc'), limit(30)));

          const points: ChartPoint[] = [];

          historySnap.docs.forEach(d => {

            const rd = d.data() as ReadingData;

            const tStr = formatTimestamp(rd.timestamp);

            if (tStr && rd.power !== undefined && rd.voltage !== undefined)

              points.push({ time: tStr, power: rd.power, voltage: rd.voltage });

          });

          setChartData(points.reverse());

        }

      } catch (err) {

        console.error('Data load error:', err);

      } finally {

        if (isMounted) { setLoading(false); setRefreshing(false); }

      }

    };



    fetchData(true);

    const intervalId = setInterval(() => fetchData(false), 15000);

    return () => { isMounted = false; clearInterval(intervalId); };

  }, [currentUser, activeTab, selectedAppliance]);



  const displayVal = (val: number | undefined | null, fixed: number) =>

    (val === undefined || val === null) ? '0' : Number(val).toFixed(fixed);



  const formatTimestamp = (ts: any): string | null => {

    try {

      if (!ts) return null;

      const options: Intl.DateTimeFormatOptions = { timeZone: 'Asia/Manila', hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' };

      if (typeof ts.toDate === 'function') return ts.toDate().toLocaleTimeString('en-US', options);

      const d = new Date(ts);

      if (!isNaN(d.getTime())) return d.toLocaleTimeString('en-US', options);

      return null;

    } catch(e) { return null; }

  };



  const batLevel = batteryStatus?.percent || 100;



  // Matches the dashboard's getTheme() exactly

  const getGradient = () => {

    if (batLevel < 20) return 'bg-gradient-to-br from-[#E11D48] to-[#881337]';

    return 'bg-gradient-to-br from-[#79e381] to-[#009cd1]';

  };



  const statCards = [

    { label: 'Live Power',     sub: 'Current Draw',  value: `${displayVal(liveData?.power, 0)} W`,    icon: Power,     bg: 'bg-white'       },

    { label: 'Voltage',        sub: 'Grid Voltage',  value: `${displayVal(liveData?.voltage, 1)} V`,   icon: Activity,  bg: 'bg-[#ECFDF5]'},

    { label: 'Current',        sub: 'Amperage',      value: `${displayVal(liveData?.current, 2)} mA`,  icon: Zap,       bg: 'bg-white'       },

    { label: 'Energy (Today)', sub: 'Cumulative',    value: `${displayVal(liveData?.energy, 2)} kWh`,  icon: TrendingUp, bg: 'bg-[#ECFDF5]' },

  ];



  return (

    <div className="space-y-6 w-full pb-2 px-2 pt-2 min-h-screen">



      {/* ── Header — plain, no background ── */}

      <div className="flex items-center justify-between">

        <div>

          <h1 className="text-3xl font-extrabold tracking-tight text-[#0F172A]">

            Real-time Monitoring

          </h1>

          <p className="text-sm font-medium mt-0.5 text-[#64748B]">

            {refreshing ? 'Updating...' : 'Auto-sync every 15s'}

          </p>

        </div>

        <div className="flex items-center gap-2">

          <div

            className="flex items-center gap-2 px-3 py-2 rounded-2xl border font-bold text-sm"

            style={{

              borderColor: batLevel < 20 ? '#E11D48' : '#79e381',

              backgroundColor: batLevel < 20 ? '#fff0f0' : '#ECFDF5',

              color: batLevel < 20 ? '#E11D48' : '#0F172A',

            }}

          >

            <Battery className={`h-4 w-4 ${batLevel < 20 ? 'animate-bounce' : ''}`} />

            {batLevel}%

          </div>

          <button

            onClick={() => setLoading(true)}

            className="flex items-center gap-1.5 px-3 py-2 rounded-2xl border border-slate-200 bg-white text-[#0F172A] text-[10px] font-bold uppercase tracking-widest hover:bg-slate-50 active:scale-95 transition-all"

          >

            <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`} />

            {refreshing ? 'Syncing' : 'Refresh'}

          </button>

        </div>

      </div>



      {/* ── Tabs ── */}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">

        <TabsList className="grid w-full grid-cols-2 rounded-2xl border border-slate-100 bg-white shadow-sm p-1">

          {(['mainline', 'appliance'] as const).map((tab) => {

            const isActive = activeTab === tab;

            const isDisabled = tab === 'appliance' && appliances.length === 0;

            return (

              <TabsTrigger

                key={tab}

                value={tab}

                disabled={isDisabled}

                className="rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"

                style={isActive ? {

                  background: 'linear-gradient(135deg, #79e381, #009cd1)',

                  color: '#fff',

                  boxShadow: '0 2px 8px rgba(0,156,209,0.25)',

                } : { color: '#0F172A' }}

              >

                {tab === 'mainline' ? <Home className="h-4 w-4" /> : <Plug className="h-4 w-4" />}

                {tab === 'mainline' ? 'Mainline' : 'Appliances'}

              </TabsTrigger>

            );

          })}

        </TabsList>



        {/* Appliance selector pills */}

        {activeTab === 'appliance' && (

          <div className="flex gap-2 overflow-x-auto pb-1">

            {appliances.map(app => (

              <button

                key={app.id}

                onClick={() => setSelectedAppliance(app)}

                className={`whitespace-nowrap px-4 py-2 rounded-2xl text-sm font-bold border transition-all active:scale-95 ${

                  selectedAppliance?.id === app.id

                    ? 'bg-gradient-to-br from-[#79e381] to-[#009cd1] text-white border-transparent shadow-md'

                    : 'bg-white text-[#0F172A] border-slate-200'

                }`}

              >

                {app.name}

              </button>

            ))}

          </div>

        )}



        <TabsContent value={activeTab} className="space-y-4 mt-0">



          {/* ── KPI stat cards — matches dashboard KPI grid exactly ── */}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

            {statCards.map(card => (

              <Card key={card.label} className={`border border-slate-100 shadow-sm rounded-2xl ${card.bg} gap-2`}>

                <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between text-[#64748B]">

                  <span className="text-[10px] font-bold uppercase tracking-widest">{card.label}</span>

                  <card.icon className="h-4 w-4 text-[#212529]" />

                </CardHeader>

                <CardContent className="p-4 pt-1">

                  {loading ? (

                    <Loader2 className="h-6 w-6 animate-spin text-[#009CD1]" />

                  ) : (

                    <>

                      <div className="text-2xl font-black text-[#0F172A]">{card.value}</div>

                      <p className="text-[10px] text-[#64748B] font-semibold mt-0.5">{card.sub}</p>

                    </>

                  )}

                </CardContent>

              </Card>

            ))}

          </div>



          {/* ── Chart card — matches "Live Connection Details" style ── */}

          <Card className="border border-slate-100 shadow-sm overflow-hidden rounded-2xl bg-white gap-2">

            <div className={`px-4 py-2 text-[10px] font-bold text-white uppercase tracking-widest text-center ${getGradient()}`}>

              Live Power &amp; Voltage — Updated every 15s

            </div>

            <CardContent className="p-4">

              {chartData.length > 0 ? (

                <div className="h-[300px] w-full">

                  <ResponsiveContainer width="100%" height="100%">

                    <LineChart data={chartData}>

                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />

                      <XAxis

                        dataKey="time"

                        stroke="#94a3b8"

                        fontSize={11}

                        tickLine={false}

                        axisLine={false}

                        minTickGap={30}

                      />

                      <YAxis

                        yAxisId="left"

                        stroke="#009CD1"

                        fontSize={11}

                        tickLine={false}

                        axisLine={false}

                        tickFormatter={(v) => `${v}W`}

                      />

                      <YAxis

                        yAxisId="right"

                        orientation="right"

                        stroke="#79e381"

                        fontSize={11}

                        tickLine={false}

                        axisLine={false}

                        domain={['auto', 'auto']}

                        tickFormatter={(v) => `${v}V`}

                      />

                      <Tooltip

                        contentStyle={{

                          backgroundColor: '#fff',

                          borderRadius: '1rem',

                          border: '1px solid #e2e8f0',

                          fontSize: 12,

                          fontWeight: 700,

                        }}

                        labelStyle={{ color: '#0F172A' }}

                      />

                      <Line

                        yAxisId="left"

                        type="monotone"

                        dataKey="power"

                        name="Power (W)"

                        stroke="#009CD1"

                        strokeWidth={2.5}

                        dot={false}

                        activeDot={{ r: 5, fill: '#009CD1' }}

                        isAnimationActive={false}

                      />

                      <Line

                        yAxisId="right"

                        type="monotone"

                        dataKey="voltage"

                        name="Voltage (V)"

                        stroke="#79e381"

                        strokeWidth={2.5}

                        dot={false}

                        activeDot={{ r: 5, fill: '#79e381' }}

                        isAnimationActive={false}

                      />

                    </LineChart>

                  </ResponsiveContainer>

                </div>

              ) : (

                <div className="h-[300px] flex flex-col items-center justify-center gap-2">

                  {loading ? (

                    <>

                      <Loader2 className="h-8 w-8 animate-spin text-[#009CD1]" />

                      <p className="text-sm font-semibold text-[#0F172A]">Fetching initial data...</p>

                    </>

                  ) : (

                    <>

                      <Activity className="h-10 w-10 opacity-20 text-[#009CD1]" />

                      <p className="font-bold text-[#0F172A]">No recent data found.</p>

                      <p className="text-xs text-[#64748B]">Charts will update when hardware is active.</p>

                    </>

                  )}

                </div>

              )}

            </CardContent>

          </Card>



        </TabsContent>

      </Tabs>

    </div>

  );

}