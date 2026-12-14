// 'use client';

// import { useEffect, useState } from 'react';
// import { supabase } from '@/lib/supabase';

// interface Member {
//   id: string;
//   name: string;
// }

// interface Subscription {
//   id: string;
//   member_id: string;
//   month: number;
//   year: number;
//   paid: boolean;
// }

// const MONTHS = [
//   'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
//   'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
// ];

// export default function SubscriptionsTab() {
//   const [members, setMembers] = useState<Member[]>([]);
//   const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
//   const [newMemberName, setNewMemberName] = useState('');
//   const [currentYear] = useState(new Date().getFullYear());
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetchData();
//   }, []);

//   const fetchData = async () => {
//     try {
//       // Fetch members
//       const { data: membersData, error: membersError } = await supabase
//         .from('members')
//         .select('*')
//         .order('created_at', { ascending: true });

//       if (membersError) throw membersError;
//       setMembers(membersData || []);

//       // Fetch subscriptions
//       const { data: subscriptionsData, error: subscriptionsError } = await supabase
//         .from('subscriptions')
//         .select('*')
//         .eq('year', currentYear);

//       if (subscriptionsError) throw subscriptionsError;
//       setSubscriptions(subscriptionsData || []);
//     } catch (error) {
//       console.error('Error fetching data:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const addMember = async () => {
//     if (!newMemberName.trim()) return;

//     try {
//       const { data, error } = await supabase
//         .from('members')
//         .insert([{ name: newMemberName }])
//         .select();

//       if (error) throw error;
      
//       if (data) {
//         setMembers([...members, data[0]]);
//         setNewMemberName('');
//       }
//     } catch (error) {
//       console.error('Error adding member:', error);
//       alert('خطأ في إضافة العضو');
//     }
//   };

//   const togglePayment = async (memberId: string, month: number) => {
//     try {
//       // Check if subscription exists
//       const existing = subscriptions.find(
//         s => s.member_id === memberId && s.month === month && s.year === currentYear
//       );

//       if (existing) {
//         // Update existing
//         const { error } = await supabase
//           .from('subscriptions')
//           .update({ paid: !existing.paid })
//           .eq('id', existing.id);

//         if (error) throw error;

//         setSubscriptions(subscriptions.map(s =>
//           s.id === existing.id ? { ...s, paid: !s.paid } : s
//         ));
//       } else {
//         // Create new
//         const { data, error } = await supabase
//           .from('subscriptions')
//           .insert([{ member_id: memberId, month, year: currentYear, paid: true }])
//           .select();

//         if (error) throw error;
//         if (data) setSubscriptions([...subscriptions, data[0]]);
//       }
//     } catch (error) {
//       console.error('Error toggling payment:', error);
//       alert('خطأ في تحديث الدفع');
//     }
//   };

//   const isPaid = (memberId: string, month: number) => {
//     const sub = subscriptions.find(
//       s => s.member_id === memberId && s.month === month && s.year === currentYear
//     );
//     return sub?.paid || false;
//   };

//   const getMemberYearTotal = (memberId: string) => {
//     return subscriptions.filter(
//       s => s.member_id === memberId && s.year === currentYear && s.paid
//     ).length;
//   };

//   if (loading) {
//     return <div className="text-center py-8">جاري التحميل...</div>;
//   }

//   return (
//     <div>
//       {/* Add Member Form */}
//       <div className="mb-6 p-4 bg-indigo-50 rounded-lg">
//         <h3 className="text-lg font-semibold mb-3 text-indigo-900">إضافة عضو جديد</h3>
//         <div className="flex gap-3">
//           <input
//             type="text"
//             value={newMemberName}
//             onChange={(e) => setNewMemberName(e.target.value)}
//             placeholder="الاسم الكامل"
//             className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//             onKeyPress={(e) => e.key === 'Enter' && addMember()}
//           />
//           <button
//             onClick={addMember}
//             className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold"
//           >
//             إضافة
//           </button>
//         </div>
//       </div>

//       {/* Subscriptions Table */}
//       <div className="overflow-x-auto">
//         <table className="w-full border-collapse">
//           <thead>
//             <tr className="bg-indigo-600 text-white">
//               <th className="border border-indigo-500 px-4 py-3 text-right sticky right-0 bg-indigo-600">
//                 الاسم الكامل
//               </th>
//               {MONTHS.map((month, index) => (
//                 <th key={index} className="border border-indigo-500 px-3 py-3 text-center min-w-[80px]">
//                   {month}
//                 </th>
//               ))}
//               <th className="border border-indigo-500 px-4 py-3 text-center">
//                 مجموع السنة
//               </th>
//             </tr>
//           </thead>
//           <tbody>
//             {members.length === 0 ? (
//               <tr>
//                 <td colSpan={14} className="text-center py-8 text-gray-500">
//                   لا يوجد أعضاء. قم بإضافة عضو جديد أعلاه.
//                 </td>
//               </tr>
//             ) : (
//               members.map((member) => (
//                 <tr key={member.id} className="hover:bg-gray-50">
//                   <td className="border border-gray-300 px-4 py-3 font-semibold sticky right-0 bg-white">
//                     {member.name}
//                   </td>
//                   {MONTHS.map((_, monthIndex) => {
//                     const paid = isPaid(member.id, monthIndex + 1);
//                     return (
//                       <td key={monthIndex} className="border border-gray-300 p-2 text-center">
//                         <button
//                           onClick={() => togglePayment(member.id, monthIndex + 1)}
//                           className={`w-full py-2 px-3 rounded transition-all ${
//                             paid
//                               ? 'bg-green-500 text-white hover:bg-green-600'
//                               : 'bg-red-500 text-white hover:bg-red-600'
//                           }`}
//                         >
//                           {paid ? '✔️ دفع' : '❌ لم يدفع'}
//                         </button>
//                       </td>
//                     );
//                   })}
//                   <td className="border border-gray-300 px-4 py-3 text-center font-bold text-indigo-900">
//                     {getMemberYearTotal(member.id)} / 12
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }
// 'use client';

// import { useEffect, useState } from 'react';
// import { supabase } from '../lib/supabase';
// import { useAuth } from './AuthProvider';

// interface Member {
//   id: string;
//   name: string;
// }

// interface Subscription {
//   id: string;
//   member_id: string;
//   month: number;
//   year: number;
//   paid: boolean;
// }

// const MONTHS = [
//   'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
//   'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
// ];

// export default function SubscriptionsTab() {
//   const [members, setMembers] = useState<Member[]>([]);
//   const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
//   const [newMemberName, setNewMemberName] = useState('');
//   const [currentYear] = useState(new Date().getFullYear());
//   const [loading, setLoading] = useState(true);
//   const { isAdmin } = useAuth();

//   useEffect(() => {
//     fetchData();
//   }, []);

//   const fetchData = async () => {
//     try {
//       // Fetch members
//       const { data: membersData, error: membersError } = await supabase
//         .from('members')
//         .select('*')
//         .order('created_at', { ascending: true });

//       if (membersError) throw membersError;
//       setMembers(membersData || []);

//       // Fetch subscriptions
//       const { data: subscriptionsData, error: subscriptionsError } = await supabase
//         .from('subscriptions')
//         .select('*')
//         .eq('year', currentYear);

//       if (subscriptionsError) throw subscriptionsError;
//       setSubscriptions(subscriptionsData || []);
//     } catch (error) {
//       console.error('Error fetching data:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const addMember = async () => {
//     if (!newMemberName.trim()) return;

//     try {
//       const { data, error } = await supabase
//         .from('members')
//         .insert([{ name: newMemberName }])
//         .select();

//       if (error) throw error;
      
//       if (data) {
//         setMembers([...members, data[0]]);
//         setNewMemberName('');
//       }
//     } catch (error) {
//       console.error('Error adding member:', error);
//       alert('خطأ في إضافة العضو');
//     }
//   };

//   const togglePayment = async (memberId: string, month: number) => {
//     try {
//       // Check if subscription exists
//       const existing = subscriptions.find(
//         s => s.member_id === memberId && s.month === month && s.year === currentYear
//       );

//       if (existing) {
//         // Update existing
//         const { error } = await supabase
//           .from('subscriptions')
//           .update({ paid: !existing.paid })
//           .eq('id', existing.id);

//         if (error) throw error;

//         setSubscriptions(subscriptions.map(s =>
//           s.id === existing.id ? { ...s, paid: !s.paid } : s
//         ));
//       } else {
//         // Create new
//         const { data, error } = await supabase
//           .from('subscriptions')
//           .insert([{ member_id: memberId, month, year: currentYear, paid: true }])
//           .select();

//         if (error) throw error;
//         if (data) setSubscriptions([...subscriptions, data[0]]);
//       }
//     } catch (error) {
//       console.error('Error toggling payment:', error);
//       alert('خطأ في تحديث الدفع');
//     }
//   };

//   const isPaid = (memberId: string, month: number) => {
//     const sub = subscriptions.find(
//       s => s.member_id === memberId && s.month === month && s.year === currentYear
//     );
//     return sub?.paid || false;
//   };

//   const getMemberYearTotal = (memberId: string) => {
//     return subscriptions.filter(
//       s => s.member_id === memberId && s.year === currentYear && s.paid
//     ).length;
//   };

//   if (loading) {
//     return <div className="text-center py-8">جاري التحميل...</div>;
//   }

//   return (
//     <div>
//       {/* Add Member Form - Only for Admin */}
//       {isAdmin && (
//         <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-indigo-50 rounded-lg">
//           <h3 className="text-base sm:text-lg font-semibold mb-3 text-indigo-900">إضافة عضو جديد</h3>
//           <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
//             <input
//               type="text"
//               value={newMemberName}
//               onChange={(e) => setNewMemberName(e.target.value)}
//               placeholder="الاسم الكامل"
//               className="flex-1 px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm sm:text-base"
//               onKeyPress={(e) => e.key === 'Enter' && addMember()}
//             />
//             <button
//               onClick={addMember}
//               className="w-full sm:w-auto px-4 sm:px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold text-sm sm:text-base"
//             >
//               إضافة
//             </button>
//           </div>
//         </div>
//       )}

//       {/* Subscriptions Table */}
//       <div className="overflow-x-auto -mx-3 sm:mx-0">
//         <div className="inline-block min-w-full align-middle">
//           <table className="w-full border-collapse text-xs sm:text-sm">
//             <thead>
//               <tr className="bg-indigo-600 text-white">
//                 <th className="border border-indigo-500 px-2 sm:px-4 py-2 sm:py-3 text-right sticky right-0 bg-indigo-600 z-10 min-w-[80px] sm:min-w-[120px]">
//                   الاسم
//                 </th>
//                 {MONTHS.map((month, index) => (
//                   <th key={index} className="border border-indigo-500 px-1 sm:px-3 py-2 sm:py-3 text-center min-w-[60px] sm:min-w-[80px] whitespace-nowrap">
//                     <span className="text-[10px] sm:text-sm">{month}</span>
//                   </th>
//                 ))}
//                 <th className="border border-indigo-500 px-2 sm:px-4 py-2 sm:py-3 text-center min-w-[60px] sm:min-w-[90px] whitespace-nowrap">
//                   <span className="text-[10px] sm:text-sm">المجموع</span>
//                 </th>
//               </tr>
//             </thead>
//             <tbody>
//               {members.length === 0 ? (
//                 <tr>
//                   <td colSpan={14} className="text-center py-6 sm:py-8 text-gray-500 text-xs sm:text-sm">
//                     لا يوجد أعضاء. قم بإضافة عضو جديد أعلاه.
//                   </td>
//                 </tr>
//               ) : (
//                 members.map((member) => (
//                   <tr key={member.id} className="hover:bg-gray-50">
//                     <td className="border border-gray-300 px-2 sm:px-4 py-2 sm:py-3 font-semibold sticky right-0 bg-white z-10">
//                       <span className="block truncate max-w-[70px] sm:max-w-none text-[10px] sm:text-sm">{member.name}</span>
//                     </td>
//                     {MONTHS.map((_, monthIndex) => {
//                       const paid = isPaid(member.id, monthIndex + 1);
//                       return (
//                         <td key={monthIndex} className="border border-gray-300 p-1 text-center">
//                           <button
//                             onClick={() => isAdmin && togglePayment(member.id, monthIndex + 1)}
//                             disabled={!isAdmin}
//                             className={`w-full py-1 px-1 rounded transition-all text-[9px] sm:text-sm whitespace-nowrap ${
//                               paid
//                                 ? 'bg-green-500 text-white hover:bg-green-600'
//                                 : 'bg-red-500 text-white hover:bg-red-600'
//                             } ${!isAdmin ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer'}`}
//                           >
//                             {paid ? '✔️' : '❌'}
//                           </button>
//                         </td>
//                       );
//                     })}
//                     <td className="border border-gray-300 px-1 sm:px-4 py-2 sm:py-3 text-center font-bold text-indigo-900 text-[10px] sm:text-sm whitespace-nowrap">
//                       {getMemberYearTotal(member.id)}/12
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div>
//   );
// }
'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthProvider';

interface Member {
  id: string;
  name: string;
}

interface Subscription {
  id: string;
  member_id: string;
  month: number;
  year: number;
  paid: boolean;
}

const MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
];

export default function SubscriptionsTab() {
  const [members, setMembers] = useState<Member[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [newMemberName, setNewMemberName] = useState('');
  // L'année est maintenant modifiable (avant: constante)
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useAuth();

  // Recharger les données à chaque changement d'année
  useEffect(() => {
    setLoading(true);
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentYear]);

  const fetchData = async () => {
    try {
      // Fetch members
      const { data: membersData, error: membersError } = await supabase
        .from('members')
        .select('*')
        .order('created_at', { ascending: true });

      if (membersError) throw membersError;
      setMembers(membersData || []);

      // Fetch subscriptions of the selected year
      const { data: subscriptionsData, error: subscriptionsError } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('year', currentYear);

      if (subscriptionsError) throw subscriptionsError;
      setSubscriptions(subscriptionsData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const addMember = async () => {
    if (!newMemberName.trim()) return;

    try {
      const { data, error } = await supabase
        .from('members')
        .insert([{ name: newMemberName }])
        .select();

      if (error) throw error;

      if (data) {
        setMembers([...members, data[0]]);
        setNewMemberName('');
      }
    } catch (error) {
      console.error('Error adding member:', error);
      alert('خطأ في إضافة العضو');
    }
  };

  const togglePayment = async (memberId: string, month: number) => {
    try {
      // Check if subscription exists
      const existing = subscriptions.find(
        s => s.member_id === memberId && s.month === month && s.year === currentYear
      );

      if (existing) {
        // Update existing
        const { error } = await supabase
          .from('subscriptions')
          .update({ paid: !existing.paid })
          .eq('id', existing.id);

        if (error) throw error;

        setSubscriptions(subscriptions.map(s =>
          s.id === existing.id ? { ...s, paid: !s.paid } : s
        ));
      } else {
        // Create new
        const { data, error } = await supabase
          .from('subscriptions')
          .insert([{ member_id: memberId, month, year: currentYear, paid: true }])
          .select();

        if (error) throw error;
        if (data) setSubscriptions([...subscriptions, data[0]]);
      }
    } catch (error) {
      console.error('Error toggling payment:', error);
      alert('خطأ في تحديث الدفع');
    }
  };

  const isPaid = (memberId: string, month: number) => {
    const sub = subscriptions.find(
      s => s.member_id === memberId && s.month === month && s.year === currentYear
    );
    return sub?.paid || false;
  };

  const getMemberYearTotal = (memberId: string) => {
    return subscriptions.filter(
      s => s.member_id === memberId && s.year === currentYear && s.paid
    ).length;
  };

  return (
    <div>
      {/* Add Member Form - Only for Admin */}
      {isAdmin && (
        <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-indigo-50 rounded-lg">
          <h3 className="text-base sm:text-lg font-semibold mb-3 text-indigo-900">إضافة عضو جديد</h3>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <input
              type="text"
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
              placeholder="الاسم الكامل"
              className="flex-1 px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm sm:text-base"
              onKeyPress={(e) => e.key === 'Enter' && addMember()}
            />
            <button
              onClick={addMember}
              className="w-full sm:w-auto px-4 sm:px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-semibold text-sm sm:text-base"
            >
              إضافة
            </button>
          </div>
        </div>
      )}

      {/* Year Selector */}
      <div className="flex items-center justify-center gap-3 mb-4">
        <button
          onClick={() => setCurrentYear(currentYear - 1)}
          className="px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 font-semibold"
          aria-label="السنة السابقة"
        >
          ▶
        </button>
        <span className="text-xl font-bold text-indigo-900 min-w-[80px] text-center">
          {currentYear}
        </span>
        <button
          onClick={() => setCurrentYear(currentYear + 1)}
          className="px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 font-semibold"
          aria-label="السنة التالية"
        >
          ◀
        </button>
      </div>

      {/* Subscriptions Table */}
      {loading ? (
        <div className="text-center py-8">جاري التحميل...</div>
      ) : (
        <div className="overflow-x-auto -mx-3 sm:mx-0">
          <div className="inline-block min-w-full align-middle">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-indigo-600 text-white">
                  <th className="border border-indigo-500 px-2 sm:px-4 py-2 sm:py-3 text-right sticky right-0 bg-indigo-600 z-10 min-w-[80px] sm:min-w-[120px]">
                    الاسم
                  </th>
                  {MONTHS.map((month, index) => (
                    <th key={index} className="border border-indigo-500 px-1 sm:px-3 py-2 sm:py-3 text-center min-w-[60px] sm:min-w-[80px] whitespace-nowrap">
                      <span className="text-[10px] sm:text-sm">{month}</span>
                    </th>
                  ))}
                  <th className="border border-indigo-500 px-2 sm:px-4 py-2 sm:py-3 text-center min-w-[60px] sm:min-w-[90px] whitespace-nowrap">
                    <span className="text-[10px] sm:text-sm">المجموع</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {members.length === 0 ? (
                  <tr>
                    <td colSpan={14} className="text-center py-6 sm:py-8 text-gray-500 text-xs sm:text-sm">
                      لا يوجد أعضاء. قم بإضافة عضو جديد أعلاه.
                    </td>
                  </tr>
                ) : (
                  members.map((member) => (
                    <tr key={member.id} className="hover:bg-gray-50">
                      <td className="border border-gray-300 px-2 sm:px-4 py-2 sm:py-3 font-semibold sticky right-0 bg-white z-10">
                        <span className="block truncate max-w-[70px] sm:max-w-none text-[10px] sm:text-sm">{member.name}</span>
                      </td>
                      {MONTHS.map((_, monthIndex) => {
                        const paid = isPaid(member.id, monthIndex + 1);
                        return (
                          <td key={monthIndex} className="border border-gray-300 p-1 text-center">
                            <button
                              onClick={() => isAdmin && togglePayment(member.id, monthIndex + 1)}
                              disabled={!isAdmin}
                              className={`w-full py-1 px-1 rounded transition-all text-[9px] sm:text-sm whitespace-nowrap ${
                                paid
                                  ? 'bg-green-500 text-white hover:bg-green-600'
                                  : 'bg-red-500 text-white hover:bg-red-600'
                              } ${!isAdmin ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer'}`}
                            >
                              {paid ? '✔️' : '❌'}
                            </button>
                          </td>
                        );
                      })}
                      <td className="border border-gray-300 px-1 sm:px-4 py-2 sm:py-3 text-center font-bold text-indigo-900 text-[10px] sm:text-sm whitespace-nowrap">
                        {getMemberYearTotal(member.id)}/12
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}