import type { Profile } from '../github.ts';
import type { Save } from '../store.ts';
import { aquarium } from './aquarium.ts';
import { raid } from './raid.ts';
import { galaxy } from './galaxy.ts';
import { room } from './room.ts';
import { expedition, race, rocket, strata, train } from './journey.ts';
import { capsule, concert, fishing, invaders, slot, weather } from './show.ts';

type Scene = { title: string; desc: string; tags: string; draw: (p: Profile, now: Date, tz: string, save?: Save) => string };
export const SCENES: Record<string, Scene> = {
  aquarium: { title: 'O. 커밋 수족관', desc: '활동한 날마다 한 마리. 그날의 활동 수가 크기를, 아이디와 날짜가 어종을 정함', tags: '선택한 방향', draw: aquarium },
  raid: { title: 'A. 주간 보스 레이드', desc: '최근 7일이 7턴. 보스 HP는 직전 12주의 주간 평균', tags: '매주 변화', draw: raid },
  galaxy: { title: 'B. 나의 은하계', desc: '레포는 행성, 활동한 날은 별, 비공개 활동은 성운', tags: '감상형', draw: galaxy },
  room: { title: 'C. 개발자의 방', desc: '현재 시각과 최근 활동에 따라 방이 변함', tags: '시간대 · 상태', draw: room },
  expedition: { title: 'D. 커밋 원정대', desc: '첫 활동부터 오늘까지의 월별 활동이 산맥이 되고, 캐릭터가 오늘까지 걸어옴', tags: '전체 기록 · 시간대', draw: expedition },
  weather: { title: 'E. 잔디 날씨', desc: '평소의 나와 비교한 이번 주 날씨. 내일 예보는 같은 요일의 실제 활동 비율', tags: '매일 변화', draw: weather },
  concert: { title: 'F. 개발자 콘서트', desc: '주간 활동이 이퀄라이저, 언어가 밴드 멤버, 팔로워가 관객', tags: '상태 · 소셜', draw: concert },
  capsule: { title: 'G. 캡슐 뽑기', desc: '활동 100회마다 뽑기권 1장. 뽑은 물건은 서버에 저장되고 진열장에 쌓임', tags: '랜덤 · 저장', draw: capsule },
  fishing: { title: 'H. 커밋 낚시', desc: '활동한 날마다 한 마리. 많이 활동할수록 희귀 어종 확률이 오름', tags: '랜덤 · 매일 변화', draw: fishing },
  slot: { title: 'I. 오늘의 운세 슬롯', desc: '하루 한 번 바뀌는 결과. 스트릭이 길수록 당첨 확률이 오름', tags: '랜덤 · 매일 변화', draw: slot },
  train: { title: 'J. 커밋 특급열차', desc: '화물칸 12량이 최근 12개월. 짐의 높이가 활동량', tags: '감상형 · 시간대', draw: train },
  invaders: { title: 'K. 잔디 인베이더', desc: '최근 22주 잔디가 적이 되고 우주선이 한 주씩 격추', tags: '레트로 게임', draw: invaders },
  rocket: { title: 'L. 커밋 로켓', desc: '활동 1회 = 1km. 전체 누적 활동으로 우주정거장을 지나 달까지', tags: '누적 성장', draw: rocket },
  race: { title: 'M. 고스트 레이스', desc: '이번 주의 나, 지난주의 나, 평소의 나, 역대 최고의 내가 달리기', tags: '매일 변화', draw: race },
  strata: { title: 'N. 커밋 발굴단', desc: '연도별 활동이 지층 두께가 되고, 활동이 많은 해에 유물이 묻혀 있음', tags: '전체 기록 · 랜덤', draw: strata },
};
