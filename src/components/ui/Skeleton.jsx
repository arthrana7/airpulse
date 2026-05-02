export function CardSkeleton() {
  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl skeleton shrink-0"/>
        <div className="space-y-1.5 flex-1">
          <div className="h-3.5 w-24 skeleton"/><div className="h-2.5 w-16 skeleton"/>
        </div>
      </div>
      <div className="h-8 w-20 skeleton"/>
      <div className="h-2.5 w-full skeleton rounded-full"/>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="space-y-4">
      <div className="card p-6 flex flex-col items-center gap-4">
        <div className="w-44 h-44 rounded-full skeleton"/>
        <div className="h-4 w-32 skeleton"/>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {Array(4).fill(0).map((_,i)=><div key={i} className="card p-4 h-20 skeleton"/>)}
      </div>
    </div>
  );
}

export function DashSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array(6).fill(0).map((_,i)=><CardSkeleton key={i}/>)}
    </div>
  );
}
