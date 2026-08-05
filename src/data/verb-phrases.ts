import { VERB_PHRASE_EXAMPLES, type PhraseExample } from './verb-phrase-examples';

export interface PhraseItem {
  phrase: string;
  meaning: string;
}

export interface PhraseGroup {
  key: string;
  title: string;
  frequency: number;
  phrases: PhraseItem[];
}

const group = (key: string, title: string, frequency: number, rows: string): PhraseGroup => ({
  key,
  title,
  frequency,
  phrases: rows.trim().split('\n').map((row) => {
    const [phrase, meaning] = row.split('|');
    return { phrase: phrase.trim(), meaning: meaning.trim() };
  }),
});

export const CORE_VERB_PHRASE_GROUPS: PhraseGroup[] = [
  group('put', 'put', 7, `
put out|熄灭
put off|推迟
put away|将……收起
put down|记下
put on|穿上（戴上）；上演
put up|张贴；挂起；举起`),
  group('look', 'look', 5, `
look at|看
look for|寻找
look after|照顾
look over|检查
look through|浏览
look like|看起来像
look up|查找；查询
look out|当心
look around|向四周看
look down upon|瞧不起
look forward to|期待；盼望`),
  group('get', 'get', 4, `
get up|起床
get into|进入
get lost|迷路
get over|克服
get away|逃离
get down|下降
get on|上车
get back|返回
get off|下车
get along/on with sb.|与某人相处`),
  group('give', 'give', 8, `
give up|放弃
give away|捐赠
give back|还给；归还
give in|屈服；让步
give out|分发；散发
give sb. a lift|捎某人一程`),
  group('take', 'take', 8, `
take away|拿走
take out|取出
take over|接管
take down|记下；取下
take in|吸入
take part in|参加……
take off|脱下（衣服等）；起飞
take up|占据（时间或空间）
take care of|照顾，照料（= look after）
take pride in|为……感到自豪（= be proud of）`),
  group('turn', 'turn', 9, `
turn on|打开
turn off|关掉
turn out|结果是
turn up|调高（声音）
turn over|翻身；翻转
turn down|调低（声音）
turn around|转身；调头`),
  group('go', 'go', 4, `
go on|继续
go away|走开
go back|回去
go out|出去；熄灭
go along|沿着……走
go over|仔细检查；复习
go through|检查；遭受`),
  group('come', 'come', 6, `
come from|来自
come into|进入
come in|进入
come out|出来；出版
come down|下落；下降
come on|加油
come back|回来；想起来
come round|顺便来访
come across|（偶然）遇见
come true|（愿望等）实现
come up with|想出（主意）`),
  group('fall', 'fall', 2, `
fall behind|落后
fall asleep|入睡
fall ill|患病
fall down|倒下
fall into|掉进……里
fall off|从……掉下来
fall in love with|爱上`),
  group('call', 'call', 2, `
call off|取消
call on|号召；拜访
call up|给……打电话
call for|要求`),
  group('pick', 'pick', 7, `
pick up|捡起
pick out|挑选`),
];

export const PARTICLE_PHRASE_GROUPS: PhraseGroup[] = [
  group('up', 'up', 9, `
eat up|吃光
clean up|打扫
drink up|喝光
get up|起床
give up|放弃
make up|组成
hurry up|赶快
show up|出现
think up|想出
end up|最后处于
ring up|打电话
fix up|修理
hang up|挂断电话
bring up|教育；养育
cheer up|使……开心
grow up|成长；长大
look up|查阅；向上看
mix up|混合在一起
put up|张贴；举起
set up|搭建；建立`),
  group('out', 'out', 7, `
put out|扑灭
sell out|卖光
take out|取出
work out|解决；计算
blow out|吹灭
point out|指出
get out|出去；离开
go out|出去；熄灭
hand out|分发；发放
hang out|闲荡；闲逛
run out|用尽；耗尽
check out|结账
clear out|清理；丢掉
set out|出发；陈列
keep out|不让……进入
come out|出版
cut out|删除；切断
find out|查明；发现
try out|试用
clean out|清除；打扫干净
break out|（战争、火灾等）爆发`),
  group('away', 'away', 6, `
go away|走开
take away|拿走
get away|逃离
throw away|扔掉
run away|逃跑；跑掉
give away|赠送
put away|把……收起来；整理`),
  group('on', 'on', 6, `
put on|穿上
turn on|打开
fight on|继续战斗
pass on|传递
keep on|继续（进行）
try on|试穿
work on|从事；忙于
depend on|依赖；依靠
hold on|等一等（别挂电话）`),
  group('down', 'down', 8, `
cut down|砍倒
fall down|倒下
sit down|坐下
break down|发生故障
calm down|冷静下来
put down|记下；放下
let...down|使……失望
turn down|把……调小
write down|写下；记下`),
  group('in', 'in', 5, `
arrive in|到达
believe in|信任；信赖
hand in|交上；提交
join in|参加`),
  group('off', 'off', 8, `
cut off|切除
turn off|关掉
keep off|使……不接近
take off|脱下；起飞
put off|推迟
clean...off|把……擦掉
show off|炫耀
pay off|付清（欠款等）
get off|下车
set off|动身；起程
run off|跑掉`),
  group('about', 'about', 3, `
think about|考虑
care about|关心；在意
talk about|谈论
worry about|担心`),
  group('back', 'back', 3, `
get back|回来
give back|归还；送回
pay back|偿还（借款等）
talk back|回嘴；顶嘴
come back|回来
bring back|恢复；归还
call (sb.) back|（给某人）回电话`),
  group('for', 'for', 4, `
wait for|等候
ask for|要；要求
care for|关心
pay for|付……账
thanks for|为……而感谢
prepare for|为……做准备`),
];

export const CORE_PHRASE_COUNT = CORE_VERB_PHRASE_GROUPS.reduce(
  (total, item) => total + item.phrases.length,
  0,
);

export const PARTICLE_PHRASE_COUNT = PARTICLE_PHRASE_GROUPS.reduce(
  (total, item) => total + item.phrases.length,
  0,
);

export interface PracticePhrase extends PhraseItem, PhraseExample {
  id: number;
}

export const UNIQUE_VERB_PHRASES: PracticePhrase[] = (() => {
  const phrases = new Map<string, PhraseItem>();

  [...CORE_VERB_PHRASE_GROUPS, ...PARTICLE_PHRASE_GROUPS].forEach((item) => {
    item.phrases.forEach((phrase) => {
      if (!phrases.has(phrase.phrase)) {
        phrases.set(phrase.phrase, phrase);
      }
    });
  });

  return Array.from(phrases.values()).map((phrase, index) => {
    const phraseExample = VERB_PHRASE_EXAMPLES[phrase.phrase];
    if (!phraseExample) {
      throw new Error(`Missing example for verb phrase: ${phrase.phrase}`);
    }

    return {
      id: index + 1,
      ...phrase,
      ...phraseExample,
    };
  });
})();
