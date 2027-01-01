"use strict";

// 剧情层：独立侧层，不参与主线重置，也不改动任何游戏数值。
// 剧情文本来自《剧情.docx》；triggerId 对应下方 storyTriggerMet()。
addLayer("story", {
    name: "剧情",
    symbol: "S",
    color: "#c792ea",
    resource: "剧情进度",
    row: "side",
    position: 0.5,
    layerShown() { return true; },
    shouldNotify() { return false; },
    startData() {
        return {
            unlocked: true,
            points: n(0),
            resetTime: n(0),
            currentChapter: 0,
            currentGroup: layers.story.chapters[0].group,
            readingChapter: null,
            seen: layers.story.chapters.map((_, index) => index === 0),
            choices: {},
            amplifierReset: false,
        };
    },
    chapters: [
        {
            id: "prologue",
            group: "序章",
            title: "序章 · 473362",
            subtitle: "你为什么能看到树呢？",
            triggerId: "always",
            requirement: "立即可见",
            text: `你为什么能看到树呢？
因为……我编不出来……
实话告诉你，tmt用了vue.js……
算了，跟你讲你也不懂，并且我也不知道
并且为什么我要meta一下
那我说点什么什么呢？
我是473362，我看懂大部分tmt的源代码了
我会给你加点什么，删点什么
我能删软上限，比如删除游戏
算了，不说了，反正你也不会看这个剧情的
你随时可以再用AI生成一个剧情的
α-转换
最后，不要被无限限制`,
            choices: [],
        },
        {
            id: "character-loader",
            group: "人物设定",
            title: "人物设定 · loader3229",
            subtitle: "没人知道为什么会存在这样一个存在",
            triggerId: "always",
            requirement: "阅读序章后",
            text: `似乎无限强大。
不死之身。
传说中，达到3229级就能[数据删除]。`,
            choices: [],
        },
        {
            id: "m1",
            group: "第一章 · 数据",
            title: "M1 · 没有门的房间",
            subtitle: "这层楼不生产任何东西，它只生产名字。",
            triggerId: "m1",
            requirement: "首次获得 10 数据",
            text: `这间屋子没有门，也没有窗。
你醒过来的时候，墙上已经有一个数字了：0。它在你看着的时候变成 1、2、3，不快，很稳，像有人早就替它上好了发条。你试着不去看它，它照样长。这台机器不需要你。

你伸手按住那个数字。它没有碎，也没有消失，只是换了个名字——数据。

于是你明白了两件事：这层楼不生产任何东西，它只生产名字；而每一个名字背后，都有人在很久以前替你调过一次参数。

墙的最下面有一行刻字，位置很低，像是蹲着写完的。落款被人反复摸过，磨没了。`,
            choices: [],
        },
        {
            id: "m2",
            group: "第一章 · 数据",
            title: "M2 · 他留下的第二个自己",
            subtitle: "你现在拥有的所有速度，都是别人的耐心。",
            triggerId: "m2",
            requirement: "解锁复制器",
            text: `他一个人做不完。
所以他自己动手，造了一个能替自己做的东西：不用吃饭，不用睡觉，不会怀疑自己为什么要做这件事。它只会复制，每过一秒就多一倍。
你看着它从 1 涨到 2、4、8、16，心里有一种很奇怪的不安——不是因为它快，是因为它太听话了。

它是他留下的第二个自己。他把自己那份耐心拆下来，装了进去，然后人就走了。

你现在拥有的所有速度，都是别人的耐心。`,
            choices: [],
        },
        {
            id: "m3",
            group: "第一章 · 数据",
            title: "M3 · 墙是你自己的速度",
            subtitle: "墙从来不拦在前面的路上。",
            triggerId: "m3",
            requirement: "第一次抵达时间墙",
            text: `涨到 1024 的时候，它第一次出问题。
不是被什么拦住了，是它自己太满，满到只能往外漏——数字开始互相开方，越涨越慢，像一个人跑过某一口气之后，发现自己只能大口喘。

你这才看懂墙是什么东西。
墙从来不拦在前面的路上。墙是你自己的速度。你跑得越快，撞得越早，撞上去的时候，面前什么都没有。

他在这面墙跟前站了很久，最后写下四个字：时间墙是这样的。
写完他就走了。这句话不是抱怨，是留给后面的人的——他大概希望第二个上来的人，别在这儿浪费时间找一扇不存在的门。`,
            choices: [],
        },
        {
            id: "m4",
            group: "第一章 · 数据",
            title: "M4 · 缝的背面",
            subtitle: "往上走的人不止你一个。",
            triggerId: "m4",
            requirement: "购买升级 16 并达到 2e4 数据",
            text: `天花板裂开一道缝。
缝的背面不属于这层楼。那里的数字有别的名字，颜色也不一样，规则在换——你甚至不确定到了上面，自己现在攒的这些东西还算不算数。

他试过。他没上去。裂缝太窄，或者那时候他手里的东西还不够，反正结果是：你在缝的下面，看见了一行比别处更深的刻字——「另一个世界」。

他留下的机器倒是爬上去了。第一个分身顺着缝挤了过去，在那里继续转，替这一层续命。

你忽然意识到一件事：往上走的人不止你一个，你只是排在比较后面。`,
            choices: [],
        },
        {
            id: "m5",
            group: "第一章 · 数据",
            title: "M5 · 他造的东西也在造东西",
            subtitle: "他搭了一台会自己长高的梯子。",
            triggerId: "m5",
            requirement: "进入第二层",
            text: `你到了上面，回头看了一眼。
第一层还在跑。你走的时候忘了关它，它也不需要你关——从你按下去的那一刻起，它就已经不属于你了。

墙上的刻字一直排到第 26 行。第 21 行写着「递归」，第 22 行写着「递归递归」，第 23、24、25 行越来越长，到第 26 行，字已经挤成一团，看不清了。

那不是他在玩谐音。
那是他终于想明白、又不太愿意承认的事：他造出来的东西，也在造东西。他以为自己是在往上爬，其实他搭了一台会自己长高的梯子。

你现在站的地方，就是那台梯子长出来的。`,
            choices: [],
        },
        {
            id: "c2-1",
            group: "第二章 · 转生点数",
            title: "2-1 · 欢迎，第 1024 位",
            subtitle: "这一层没有敌人，只有选择。",
            triggerId: "c2-1",
            requirement: "进入第二层",
            tags: ["Autojump"],
            text: `门后面不是房间。是一片控制台。无数块小屏幕排到看不见的地方，每一块都亮着，每一块上面都有一行字，一行数字。

最中间那块写着：欢迎，第 1024 位。

User：「别找了，我不在这儿。」
User：「这一层装了一千块屏幕。每块后面都是我，也都不完全是我。」
User：「先把规矩说清楚——这一层没有敌人，只有选择。你每往下走一步，都得放弃一样东西。你只能带走一个。」

屏幕跳出一行小字：请重来。

User：「对，就从这一条开始。」`,
            choices: [],
        },
        {
            id: "c2-2",
            group: "第二章 · 转生点数",
            title: "2-2 · 折",
            subtitle: "第一次折会疼。",
            triggerId: "c2-2",
            requirement: "获得 1 转生点数",
            text: `你第一次按下转生。数据归零，点数归零，什么都没了。你有点想吐。

然后你看见有一样东西留了下来：核心。

User：「你刚才做的动作，叫折。把一个很大的自己，折成一个很小的盒子。」
User：「第一次折会疼。第十次你就不疼了。到第一千次，你会主动去找更快的折法。」
User：「别急着难过——盒子会变沉的。核心每折一次就厚一点，厚到后来，它比原来的你还重。」`,
            choices: [],
        },
        {
            id: "c2-3",
            group: "第二章 · 转生点数",
            title: "2-3 · 四",
            subtitle: "同一个人能忍受重复多少次？",
            triggerId: "c2-3",
            requirement: "获得第二层里程碑 1",
            text: `你正要去点那些熟悉的东西，它们自己亮了。

User：「不用点了。我替你点了。」
User：「我算过一件事：同一个人能忍受重复多少次。答案是四。」
User：「第四次开始，人就开始糊弄；第五次开始，连糊弄都懒得糊弄，只剩下手指在动。」
User：「所以我把它接过去了。你可以恨我，但你不会想自己点第五次。」`,
            choices: [],
        },
        {
            id: "c2-4",
            group: "第二章 · 转生点数",
            title: "2-4 · 从下面带上来的",
            subtitle: "这是你从下面带上来的。",
            triggerId: "c2-4",
            requirement: "获得第二层里程碑 2",
            text: `转生之后，你回头看了一眼——复制器还在。它没有跟着数据一起被抹掉。

User：「看清楚了。这不是我留下的，这是你从下面带上来的。」
User：「造它的时候，那家伙只是想让自己的手歇一会儿。他没想到这东西会被带到第二层来。」
User：「你现在用的每一份速度，都是别人省下来的力气。」`,
            choices: [],
        },
        {
            id: "c2-5",
            group: "第二章 · 转生点数",
            title: "2-5 · 艰难的抉择",
            subtitle: "一行只能是一个。",
            triggerId: "c2-5",
            requirement: "购买任意一个转生增幅器",
            text: `一整排。一行里有三个，全都亮着，全都能买。

你的手刚动了一下，屏幕上立刻有一格变灰，永远变灰。

User：「一行只能选一个。」
User：「注意，我没说『只能买一个』——你可以买很多行，每行一个。我说的是，一行只能是一个。」
User：「选完之后，那一条不会锁上。它会消失。不是被藏起来，是从来没有存在过。」
User：「哦对，墙上那行『艰难的抉择』是我写的。写完我就后悔了——因为后面每一行都比它更难。」
User：「所有走到这儿的人都会停很久。我不催。我这儿什么都缺，就不缺时间。」`,
            choices: [],
        },
        {
            id: "c2-6",
            group: "第二章 · 转生点数",
            title: "2-6 · 开始害怕失去",
            subtitle: "从这一刻起，你开始怕失去了。",
            triggerId: "c2-6",
            requirement: "获得第二层里程碑 3",
            text: `这一次转生之后，数据还在。你盯着那个没有归零的数字看了很久。

User：「恭喜。你终于有了一样不会被收走的东西。」
User：「但我得提醒你一句——从这一刻起，你开始怕失去了。」
User：「之前你什么都不怕，因为你什么都没有。」`,
            choices: [],
        },
        {
            id: "c2-7",
            group: "第二章 · 转生点数",
            title: "2-7 · 停下来",
            subtitle: "我最后一次往上走，是很久以前的事。",
            triggerId: "c2-7",
            requirement: "获得第二层里程碑 5",
            text: `你什么都没做。数字自己在长。你去倒了杯水，回来发现它长了一大截，比你手动点一年还多。

然后你发现，连转生都不用按了。数据留下来了。

User：「现在你和我一样了。」
User：「我最后一次往上走，是很久以前的事。走到这一层，我发现我可以让机器替我做所有事。然后我就再没往上走过一步。」
User：「你也会有那一天的。你会看着它自己长，觉得还挺舒服。然后你就永远停在这儿了。」

屏幕暗了几块。

User：「……我不是在劝你。我只是在记录。」`,
            choices: [],
        },
        {
            id: "c2-8",
            group: "第二章 · 转生点数",
            title: "2-8 · 记录到此为止",
            subtitle: "上面那一层不归我管。",
            triggerId: "c2-8",
            requirement: "购买升级「更远之境」",
            text: `最深处那块屏幕亮了。上面只有一张表：编号、选择、犹豫了多久。

你的那一行，犹豫时间是最长的。

User：「记录到此为止。上面那一层不归我管。」
User：「我本来想给你一句建议。想了很久，发现我没资格——给不出建议的人，通常就是留在原地不动的人。」
User：「走吧。别回头看我这一层。它跑得很好，它不需要我，也不需要你。」`,
            choices: [],
        },
        {
            id: "c2-9",
            group: "第二章 · 转生点数",
            title: "2-9 · 另一种可能",
            subtitle: "这是你还想要别的答案。",
            triggerId: "c2-9",
            requirement: "重置转生增幅器设置",
            tags: ["Autojump"],
            text: `你伸手，按下了那个按钮。所有屏幕黑了一秒。

然后那些变灰的分支，全部回来了——包括你从来没选过的那些。

你的复制器掉了一半。你能感觉到它掉下去的那一下，像有人从你身体里抽走了一根骨头。

User：「……」
User：「你是第一个按它的。」
User：「把已经拿到手的东西退回去，只为了看看另一种可能。这不是勇敢。」
User：「这是你还想要别的答案。」
User：「记一下：这一类人通常走得最远，也最容易在某一层停住。」`,
            choices: [],
        },
        {
            id: "c3-1",
            group: "第三章 · 致密点数",
            title: "3-1 · 声音被收走了",
            subtitle: "这里从头到尾没有人跟你说过一句话。",
            triggerId: "c3-1",
            requirement: "进入第三层",
            text: `门后面很安静。不是没有声音，是声音被收走了。

地面、墙、天花板，全是银的。银得不反光，像被人擦掉了所有多余的表面。

〔日志〕第 1024 号，抵达。自重 0。已归档。

你等了一句「欢迎」，等了很久。没有人来。

墙上只有编号。一行一行往上排，排到你头顶，还在往上。`,
            choices: [],
        },
        {
            id: "c3-2",
            group: "第三章 · 致密点数",
            title: "3-2 · 质量守恒",
            subtitle: "被压缩的东西不会消失，只会变小。",
            triggerId: "c3-2",
            requirement: "获得 1 致密点数",
            text: `你按下了转生。这次不一样——数据没有消失，它们被压小了。

一个很大的数字，变成了一个很小、但是很重的数。

〔日志〕首次压缩。压缩比 1：10^10。质量守恒。
〔日志〕备注：被压缩的东西不会消失，只会变小。

你忽然想到一件事：第一层那些被重置掉的东西，都去哪儿了。

——它们没有消失。它们只是被压到了这里。`,
            choices: [],
        },
        {
            id: "c3-3",
            group: "第三章 · 致密点数",
            title: "3-3 · 你再次回到这里",
            subtitle: "第 1024 位：你再次回到这里。",
            triggerId: "c3-3",
            requirement: "购买第一行前四个升级",
            text: `四块屏幕依次亮了。上面各写着一行字。

〔记录〕第 7 位：曾从这里开始。
〔记录〕第 63 位：曾在这里经过。
〔记录〕第 511 位：曾于这里驻足。
〔记录〕第 1023 位：再次回到这里。

第 1023 位是最后一个到这儿的人。他没有往上走。他的编号停在这一行下面，再也没有增加过。

你低头看最下面一行。编号是你的。

〔记录〕第 1024 位：你再次回到这里。

「再次」。你确实来过——就在刚才，你按下了这一层的第一次转生。`,
            choices: [],
        },
        {
            id: "c3-4",
            group: "第三章 · 致密点数",
            title: "3-4 · 让",
            subtitle: "说明书不会用「让」。",
            triggerId: "c3-4",
            requirement: "购买第二行前四个升级",
            text: `第二行的四块屏幕，字比第一行小。像是有人在很累的时候写的。

〔记录〕让生命蓬勃生长。
〔记录〕让死亡放慢脚步。
〔记录〕让时间冲刷伤痕。
〔记录〕让空间压缩能量。

你盯着看了很久。这不是说明书。

说明书不会用「让」。说明书说的是「将」「使」「执行」。

〔日志〕参数已生效。第 1024 号，请继续。

只有最后一行是说明书。`,
            choices: [],
        },
        {
            id: "c3-5",
            group: "第三章 · 致密点数",
            title: "3-5 · 缝的背面",
            subtitle: "你终于两个都要了。",
            triggerId: "c3-5",
            requirement: "购买升级「结构重载I」",
            text: `仪器上出现了两个开关，同时亮着。

你记得第二层的规矩：一行只能选一个。选完之后，另一条不是锁上，是从未存在过。

〔日志〕解除限制。归档回调。

墙的最深处打开一道缝。里面是你的东西——两排。

一排是你选过的。另一排，是你没选的那一条。

〔日志〕备注：所有未被选择的分支，均存放于本层。自重不为零。

你伸手，把另一条也拿了出来。它还是热的。

你终于两个都要了。只是「当初」已经过去了——你现在拿到的，是一个被压了很久的版本。`,
            choices: [],
        },
        {
            id: "c3-6",
            group: "第三章 · 致密点数",
            title: "3-6 · 不再记录",
            subtitle: "它不再拒绝你了。它也不再记录你了。",
            triggerId: "c3-6",
            requirement: "同时购买「结构重载II」与「结构重载III」",
            text: `三行，九个开关，全部同时亮着。

〔日志〕观测到矛盾记录：同一编号，同一时刻，选择了三条互斥路径。
〔日志〕归档逻辑：拒绝。
〔日志〕归档逻辑：拒绝。
〔日志〕归档逻辑：……

仪器安静了两秒。

它不再拒绝你了。它也不再记录你了。

你有点想道歉。但这里从来没有人可以道歉。`,
            choices: [],
        },
        {
            id: "c3-7",
            group: "第三章 · 致密点数",
            title: "3-7 · 黑洞压缩",
            subtitle: "奇点内没有时间。",
            triggerId: "c3-7",
            requirement: "核心等级达到 32",
            text: `核心压到第 32 层的时候，它塌了。

不是碎了。是往自己里面塌，塌成一个点——小到看不见，但你能感觉到它在拽你的手。

〔日志〕黑洞压缩开放。
〔日志〕备注：奇点内没有时间。放进去的东西不会变老。

所以你刚才从缝里拿出来的那些旧分支，还是热的。

所以这一层所有的东西都还在。它们只是在那儿，等着。`,
            choices: [],
        },
        {
            id: "c3-8",
            group: "第三章 · 致密点数",
            title: "3-8 · 第 11 次",
            subtitle: "我进去过十一次。",
            triggerId: "c3-8",
            requirement: "进入「奇点压缩」",
            text: `你走了进去。点数清零，数据清零，复制器清零。

里面没有上下，也没有方向。你只能把手边的东西一直往中心压，压到自己变重。

〔日志〕第 1024 号，进入。第 11 次。

你愣了一下——你明明是第一次进来。

〔日志〕（第 1024 号）
〔日志〕我进去过十一次。第十一次出来以后，我想不起上面长什么样了。

然后下一行，字迹回到编号格式，像什么都没发生。

〔日志〕第 1024 号，压缩中。请继续。`,
            choices: [],
        },
        {
            id: "c3-9",
            group: "第三章 · 致密点数",
            title: "3-9 · 第一次有人声",
            subtitle: "你好，挑战者。",
            triggerId: "c3-9",
            requirement: "购买升级「步入门扉」",
            text: `最上面那道门开了。门后面的光是橙色的。

这里从头到尾没有人跟你说过一句话。你已经习惯安静了。

〔日志〕第 1024 号，离开。自重 ——

自重那一栏是空的。它算不出来。

你走下最后一级台阶。台阶也是银的。

然后你听见有人说话。

「你好，挑战者。」

你停住了。这是这一层，第一次有人声。`,
            choices: [],
        },
        {
            id: "c3-10",
            group: "第三章 · 致密点数",
            title: "3-10 · 我也有一个",
            subtitle: "就这五个字。",
            triggerId: "c3-10",
            requirement: "获得第三层里程碑 3",
            text: `这一次压缩，别的东西都碎了。只有二阶核心还在。

你反复进去，出来，再进去。它一次都没有被抹掉。

〔异常〕观测到不可压缩物。
〔复核〕不可压缩。
〔复核〕不可压缩。
〔复核〕……

很长时间没有新的字。你以为它坏了。

〔日志〕我也有一个。

就这五个字。没有编号，没有备注，没有参数。

又隔了很久，才出现下一行，字迹回到原来的格式，一笔都没抖。

〔日志〕第 1024 号，请继续。`,
            choices: [],
        },
        {
            id: "c4-1",
            group: "第四章 · 攻击力",
            title: "4-1 · 挑战者",
            subtitle: "在这一层，你的目标就是打败我。",
            triggerId: "c4-1",
            requirement: "获得 1 攻击力",
            text: `你好，挑战者。我是 loader。如你所见，在这一层你的目标就是打败我。那么，现在开始吧。`,
            choices: [],
        },
        {
            id: "c4-2",
            group: "第四章 · 攻击力",
            title: "4-2 · 100 攻击力",
            subtitle: "可惜你遇到的是我。",
            triggerId: "c4-2",
            requirement: "获得第四层里程碑 12",
            text: `你有 100 攻击力了。这在其他的游戏里都可以秒杀敌人了。可惜你遇到的是我。

（loader 将你打飞）

小子，记住，你是打不败我的。`,
            choices: [],
        },
        {
            id: "c4-3",
            group: "第四章 · 攻击力",
            title: "4-3 · 1024 管血",
            subtitle: "你还要练练啊。",
            triggerId: "c4-3",
            requirement: "获得第四层里程碑 3",
            text: `你只打掉我 4 管血。可惜我有 1024 管，你还要练练啊。

（你再次被 loader 击飞，但你感觉到有什么在提升着你的力量）`,
            choices: [],
        },
        {
            id: "c4-4",
            group: "第四章 · 攻击力",
            title: "4-4 · 躲猫猫",
            subtitle: "想开始玩躲猫猫了？",
            triggerId: "c4-4",
            requirement: "获得第四层里程碑 9",
            text: `你打掉了我 24 管血，只不过是零头，哈哈。不过你的进步也够神速的。

（你突然理解了什么，缩回了前面的层）

怎么，想开始玩躲猫猫了……

（你在进行自动化后回到了战场）

天啊，我还以为你走了呢。不过你还是打败不了我。`,
            choices: [],
        },
        {
            id: "c4-5",
            group: "第四章 · 攻击力",
            title: "4-5 · 874 管血",
            subtitle: "player 这次稳住了。",
            triggerId: "c4-5",
            requirement: "获得第四层里程碑 16",
            text: `loader 再次将 player 打飞，然而 player 这次稳住了。

player 再次打向 loader。loader 逐步掉血，他现在只有 874 管血了。然而 player 这边形势也不大好，ta 身上的伤越来越严重了。

（这里主角名字先用 player 代替）`,
            choices: [],
        },
        {
            id: "c4-6",
            group: "第四章 · 攻击力",
            title: "4-6 · 第二阶段",
            subtitle: "新的形态吗？有意思。",
            triggerId: "c4-6",
            requirement: "购买第四层升级 15",
            tags: ["Autojump"],
            text: `player 再次被 loader 打倒在地，然而 ta 已经没有力气再起来了。player 现在处于濒死之际。

player：「呵，我的旅途……就这样结束了吗？真可悲啊！」
loader：「现在看来，你与之前那些人没什么不同。我本以为你会更强一些的。再见了，小子。」

loader 转身离开了。

player：「我的一生就结束在这里了吗？可我还想活下来。」

player 不知道的是，ta 内心的愿望无意中驱使了 ta 体内潜藏的力量，使得数据飞向了 ta 的身体。

loader 原本小声自言自语：「ta 这就死了，真是太无趣了。等待下一个挑战者吧。」但 ta 突然觉察到背后发生了一些事情。

loader 回头看去，发现数据正在源源不断地涌向 player 的身体，使 ta 的伤势完全恢复了，甚至重塑了衣服，赋予了他一个新的形态。

loader：「新的形态吗？有意思。」

player 站起身，通过意念塑造出一把由数据构成的大剑。

player：「现在我们的战斗进入了第二阶段。」

loader 也从空中凭空召唤了一把剑，并说道：「这是什么？哦，是一把剑。我已经好久都没有看见剑了，希望你能让我打得尽兴。」`,
            choices: [],
        },
        {
            id: "c4-7",
            group: "第四章 · 攻击力",
            title: "4-7 · 懦夫",
            subtitle: "你真是个懦夫。",
            triggerId: "c4-7",
            requirement: "获得第四层里程碑 18，并阅读 4-6",
            text: `即使有剑，你也就那样。

（loader 一剑刺向了你，你好像想到了什么，突然缩回了前面的层）

loader：「你真是个懦夫。」

（你从上面突袭了 loader，ta 现在只有 844 管血了）

loader：「可恶！」`,
            choices: [],
        },
        {
            id: "c4-8",
            group: "第四章 · 攻击力",
            title: "4-8 · 递归屏障",
            subtitle: "我就让你被困住。",
            triggerId: "c4-8",
            requirement: "获得第四层里程碑 20，并完成指定递归升级",
            text: `你继续在几个层间上下穿梭。转眼间你就召唤了转生之剑，同时也加强了你在前面层的结果。

loader：「我实在是跟不上。那么，我就让你被困住。」

（又是递归的升级，一次又一次）`,
            choices: [],
        },
        {
            id: "c4-9",
            group: "第四章 · 攻击力",
            title: "4-9 · 第三阶段",
            subtitle: "现在，第三阶段已至。",
            triggerId: "c4-9",
            requirement: "获得第四层里程碑 22，并阅读 4-6",
            text: `player 召唤了本源之剑，劈开了递归屏障，又召唤了复制之剑刺向 loader。

loader 躲闪不及，又掉了血，现在只有 824 管血了。loader 气急败坏，向 player 冲去，没有命中，自己又掉了血。

player 趁机召唤了奇点之剑，打飞了 loader。

loader 只有 649 管血了。loader 彻底认真，身后双翼逐步显现，并召唤了一把长矛，打坏了 player 的一些升级。

player 想要防御，所以 ta 用递归屏障的碎片与数据进行融合，创造了数据之盾。

player：「现在，第三阶段已至。」`,
            choices: [],
        },
        {
            id: "c4-10",
            group: "第四章 · 攻击力",
            title: "4-10 · 新的盾",
            subtitle: "你居然创造出了一个新的盾。",
            triggerId: "c4-10",
            requirement: "累计打掉 404 段血条，并达到 1e40 攻击力",
            text: `不错哟，第三阶段。不过我还是那句话，你打不过我。现在，吃我一击。

（你被矛刺中，盾牌为你挡住了。然后你旋即用另外一只手拿着数据之剑刺向了 loader。）

可恶，再吃我一击……

loader：「可恶，我只剩下 620 管血了，而你居然创造出了一个新的盾。」`,
            choices: [],
        },
        {
            id: "c4-11",
            group: "第四章 · 攻击力",
            title: "4-11 · 武器大师",
            subtitle: "在绝对的力量面前，这是无用的。",
            triggerId: "c4-11",
            requirement: "购买第四层升级 56",
            text: `loader：「哦，天啊。你的剑和你的盾一样多了，都是 5 把。你真的是一个武器大师。不过，在绝对的力量面前，这是无用的。」`,
            choices: [],
        },
        {
            id: "c4-12",
            group: "第四章 · 攻击力",
            title: "4-12 · 终极之剑",
            subtitle: "真是讽刺啊。",
            triggerId: "c4-12",
            requirement: "购买第四层升级 65",
            text: `天啊，我只有 100 管血了。你真是个可怕的对手。

（loader 想要闪避，但已经来不及了）

呃，我只剩 24 管血了。真是讽刺啊。

（loader 决定殊死一搏，ta 的背后又成型了两片羽翼）

（你尝试攻过去，但止步于 loader 强大的防御）

于是你将前 5 把剑融合在一起，形成了终极之剑，向 loader 砍去。`,
            choices: [],
        },
        {
            id: "c4-13",
            group: "第四章 · 攻击力",
            title: "4-13 · 击败",
            subtitle: "恭喜你，成为了这么久以来唯一击败我的人。",
            triggerId: "c4-13",
            requirement: "首次击败 loader3229",
            tags: ["Autojump"],
            text: `loader 的盾被你击破，ta 只剩 1 管血了。

loader：「我就要死了。恭喜你，成为了这么久以来，唯一击败我的人。」

一击致命。loader 死去了……吗？虽然 ta 的血条确实归零了，但总感觉 ta 还活着。

不管了。你走向了通往下一层的大门。`,
            choices: [],
        },
        {
            id: "c4-14",
            group: "第四章 · 攻击力",
            title: "4-14 · loader lv.2",
            subtitle: "没有想到吧，我根本就没有死。",
            triggerId: "c4-14",
            requirement: "购买第四层升级 66",
            tags: ["Hidden", "Autojump"],
            text: `你推开了通往下一层的大门，还没有来得及进入。突然，你感觉到背后有攻击袭来。

你习惯性地用盾挡住了这一击。你回头看了一眼，发现攻击你的人居然是 loader。ta 精神焕发，完全不像死过一次的人。

loader：「没有想到吧，我根本就没有死。」loader 说，「现在在你面前的是 loader lv.2。」

你于是用终极之剑再砍一次 loader，但你发现事情不对。loader 血量下降得十分低，于是你急忙缩进了下一层。`,
            choices: [],
        },
        {
            id: "c5",
            group: "第五章 · 飞升点数",
            title: "第五章 · 飞升点数",
            subtitle: "【剧情占位】",
            triggerId: "c5",
            requirement: "进入第五层",
            text: "【剧情占位】\n\n本章节尚未填写正文。",
            choices: [],
        },
        {
            id: "c6",
            group: "第六章 · 遗迹",
            title: "第六章 · 遗迹",
            subtitle: "【剧情占位】",
            triggerId: "c6",
            requirement: "进入第六层",
            text: "【剧情占位】\n\n本章节尚未填写正文。",
            choices: [],
        },
        {
            id: "c7",
            group: "第七章 · 中子素尘埃",
            title: "第七章 · 中子素尘埃",
            subtitle: "【剧情占位】",
            triggerId: "c7",
            requirement: "进入第七层",
            text: "【剧情占位】\n\n本章节尚未填写正文。",
            choices: [],
        },
        {
            id: "c8",
            group: "第八章 · 本质",
            title: "第八章 · 本质",
            subtitle: "【剧情占位】",
            triggerId: "c8",
            requirement: "进入第八层",
            text: "【剧情占位】\n\n本章节尚未填写正文。",
            choices: [],
        },
        {
            id: "c9",
            group: "第九章 · ？？？",
            title: "第九章 · ？？？",
            subtitle: "【剧情占位】",
            triggerId: "never",
            requirement: "尚未配置",
            text: "【剧情占位】\n\n本章节尚未填写正文。",
            choices: [],
        },
        {
            id: "c10",
            group: "第十章 · ？？？",
            title: "第十章 · ？？？",
            subtitle: "【剧情占位】",
            triggerId: "never",
            requirement: "尚未配置",
            text: "【剧情占位】\n\n本章节尚未填写正文。",
            choices: [],
        },
        {
            id: "ending",
            group: "终章",
            title: "尾声 · 回到 0",
            subtitle: "那句话得由你留下。",
            triggerId: "ending",
            requirement: "终局",
            text: `最后那个数字从很大很大一路退回来，停在 0。

没有人赢，也没有人输——只是这台机器终于被允许停一下。

和第一天一样，墙还在长。0，1，2，3。

如果有一天有人从最下面推开门走进来，他会看到一行刻字，位置很低，像是蹲着写的。

那句话得由你留下。`,
            choices: [],
        },
    ],
    tabFormat: {
        "故事": {
            content: [
                ["raw-html", storyRenderPage],
            ],
        },
        "说明": {
            content: [
                ["infobox", "storyInfo"],
            ],
        },
    },
    infoboxes: {
        storyInfo: {
            title: "剧情层使用说明",
            body: "剧情文本来自《剧情.docx》。\n\n先选择章节标签，再选择该章的一段剧情，点击后才会显示正文。已解锁内容可以从侧层 S 随时回顾。\n\n章节会按照文档中的条件随游戏进度解锁。Autojump 标签表示解锁后自动进入该段正文；Hidden 标签表示解锁前不在剧情列表中显示。\n\n人物：主角名字未定；loader3229 似乎无限强大且不死，传说达到 3229 级就能 [数据删除]。\n\n本层不会因主线层级重置而丢失已解锁剧情。",
        },
    },
    update() {
        storyUpdate();
    },
});

function storyHasAnyUpgrade(layer, ids) {
    return ids.some(id => hasUpgrade(layer, id));
}

function storyHasAllUpgrades(layer, ids) {
    return ids.every(id => hasUpgrade(layer, id));
}

function storyTriggerMet(triggerId) {
    switch (triggerId) {
        case "always": return true;
        case "m1": return player.l1.points.gte(10);
        case "m2": return hasUpgrade("l1", 12);
        case "m3": return hasUpgrade("l1", 14);
        case "m4": return hasUpgrade("l1", 16) && player.l1.points.gte("2e4");
        case "m5": return player.l2.unlocked;
        case "c2-1": return player.l2.unlocked;
        case "c2-2": return player.l2.points.gte(1);
        case "c2-3": return hasMilestone("l2", 1);
        case "c2-4": return hasMilestone("l2", 2);
        case "c2-5": return hasUpgrade("l2", 25) && storyHasAnyUpgrade("l2", [41, 42, 43, 44, 45, 51, 52, 53, 54, 55, 61, 62, 63, 64, 65, 71, 72, 73, 74, 75, 81, 82, 83, 84, 85, 91, 92, 93, 94, 95]);
        case "c2-6": return hasMilestone("l2", 3);
        case "c2-7": return hasMilestone("l2", 5);
        case "c2-8": return hasUpgrade("l2", 33);
        case "c2-9": return !!player.story.amplifierReset;
        case "c3-1": return player.l3.unlocked;
        case "c3-2": return player.l3.points.gte(1);
        case "c3-3": return storyHasAllUpgrades("l3", [11, 12, 13, 14]);
        case "c3-4": return storyHasAllUpgrades("l3", [21, 22, 23, 24]);
        case "c3-5": return hasUpgrade("l3", 42);
        case "c3-6": return storyHasAllUpgrades("l3", [51, 61]);
        case "c3-7": return getBuyableAmount("l2", 11).gte(32) || hasUpgrade("l3", 65);
        case "c3-8": return inChallenge("l3", 11) || player.l3.challenges[11] > 0;
        case "c3-9": return hasUpgrade("l3", 75);
        case "c3-10": return hasMilestone("l3", 3);
        case "c4-1": return player.l4.points.gte(1);
        case "c4-2": return hasMilestone("l4", 12);
        case "c4-3": return hasMilestone("l4", 3);
        case "c4-4": return hasMilestone("l4", 9);
        case "c4-5": return hasMilestone("l4", 16);
        case "c4-6": return hasUpgrade("l4", 15);
        case "c4-7": return hasMilestone("l4", 18) && !!player.story.seen[chaptersFindIndex("c4-6")];
        case "c4-8": return hasMilestone("l4", 20) && hasUpgrade("l4", 25) && hasUpgrade("l1", 26) && hasUpgrade("l4", 31);
        case "c4-9": return hasMilestone("l4", 22) && hasUpgrade("l4", 16);
        case "c4-10": return layers.l4.total_bars().gte(404) && player.l4.points.gte("1e40");
        case "c4-11": return hasUpgrade("l4", 56);
        case "c4-12": return hasUpgrade("l4", 65);
        case "c4-13": return hasMilestone("l4", 32);
        case "c4-14": return hasUpgrade("l4", 66);
        case "c5": return player.l5.unlocked;
        case "c6": return player.l6.unlocked;
        case "c7": return player.l7.unlocked;
        case "c8": return player.l8.unlocked;
        case "ending": return false;
        case "never":
        default: return false;
    }
}

function chaptersFindIndex(id) {
    return layers.story.chapters.findIndex(chapter => chapter.id === id);
}

function storyUpdate() {
    if (!player.story || !layers.story || !layers.story.chapters.length) return;
    const newlyUnlocked = [];
    for (let index = 1; index < layers.story.chapters.length; index++) {
        if (player.story.seen[index]) continue;
        if (!player.story.seen[index - 1]) continue;
        const chapter = layers.story.chapters[index];
        if (storyTriggerMet(chapter.triggerId)) {
            player.story.seen[index] = true;
            newlyUnlocked.push(index);
        }
    }
    if (!newlyUnlocked.length) return;
    const autoJumpIndex = newlyUnlocked.slice().reverse().find(index => storyHasTag(layers.story.chapters[index], "Autojump"));
    player.story.currentChapter = autoJumpIndex !== undefined ? autoJumpIndex : newlyUnlocked[newlyUnlocked.length - 1];
    player.story.currentGroup = layers.story.chapters[player.story.currentChapter].group;
    player.story.readingChapter = autoJumpIndex !== undefined ? autoJumpIndex : null;
    const latest = layers.story.chapters[player.story.currentChapter];
    updateTabFormats();
    if (autoJumpIndex !== undefined) {
        if (typeof showTab === "function") showTab("story");
    } else {
        doPopup("none", `新剧情已归档：${latest.title}<br>点击侧层 S 查看。`, "剧情更新", 5, "#6f42a8");
    }
}

function storyHasTag(chapter, tag) {
    return !!chapter && Array.isArray(chapter.tags) && chapter.tags.some(value => String(value).toLowerCase() === String(tag).toLowerCase());
}

function storyIsVisible(index) {
    const chapter = layers.story.chapters[index];
    return !!chapter && (storyIsUnlocked(index) || !storyHasTag(chapter, "Hidden"));
}

function storyGetChapter(index) {
    const chapters = layers.story.chapters;
    if (!chapters.length) return null;
    const safeIndex = Math.max(0, Math.min(Number(index) || 0, chapters.length - 1));
    return { chapter: chapters[safeIndex], index: safeIndex };
}

function storyIsUnlocked(index) {
    if (!layers.story || !layers.story.chapters.length) return false;
    if (index === 0) return true;
    if (player.story.seen[index]) return true;
    return !!player.story.seen[index - 1] && storyTriggerMet(layers.story.chapters[index].triggerId);
}

function storyGetGroups() {
    const groups = [];
    layers.story.chapters.forEach((chapter, index) => {
        let group = groups.find(item => item.name === chapter.group);
        if (!group) {
            group = { name: chapter.group, indices: [] };
            groups.push(group);
        }
        group.indices.push(index);
    });
    return groups;
}

function storyOpenGroup(groupName) {
    if (!storyGetGroups().some(group => group.name === groupName)) return;
    player.story.currentGroup = groupName;
    player.story.readingChapter = null;
    updateTabFormats();
}

function storyGoToChapter(index) {
    if (!storyIsUnlocked(index)) return;
    const entry = storyGetChapter(index);
    if (!entry) return;
    player.story.currentChapter = entry.index;
    player.story.currentGroup = entry.chapter.group;
    player.story.readingChapter = entry.index;
    player.story.seen[entry.index] = true;
    updateTabFormats();
}

function storyCloseStory() {
    player.story.readingChapter = null;
    updateTabFormats();
}

function storyAdvanceStory() {
    const entry = storyGetChapter(player.story.currentChapter);
    if (!entry) return;
    for (let index = entry.index + 1; index < layers.story.chapters.length; index++) {
        if (storyIsUnlocked(index)) {
            storyGoToChapter(index);
            return;
        }
    }
    storyCloseStory();
}

function storyReturnToPrologue() {
    player.story.currentChapter = 0;
    player.story.currentGroup = layers.story.chapters[0].group;
    player.story.readingChapter = null;
    updateTabFormats();
}

function storyChooseStory(chapterIndex, choiceId) {
    const entry = storyGetChapter(chapterIndex);
    if (!entry || !storyIsUnlocked(entry.index)) return;
    if (!entry.chapter.choices.some(choice => choice.id === choiceId)) return;
    player.story.choices[entry.index] = choiceId;
    updateTabFormats();
}

function storyEscapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function storyRenderTags(chapter) {
    if (!chapter.tags || !chapter.tags.length) return "";
    return `<span style="display:block;margin:0 0 10px;">${chapter.tags.map((tag, index) => {
        const colors = index % 2 === 0
            ? "background:#3b2b50;color:#e8d8f7;border-color:#c792ea;"
            : "background:#243448;color:#cfe7ff;border-color:#6aaed8;";
        return `<span style="display:inline-block;padding:3px 9px;border:1px solid;border-radius:12px;font-size:12px;${colors}">${storyEscapeHtml(tag)}</span>`;
    }).join("")}</span>`;
}

function storyRenderGroupTabs(activeGroup) {
    return storyGetGroups().map(group => {
        const active = group.name === activeGroup;
        const style = active
            ? "background:#6f42a8;color:#fff;border-color:#c792ea;"
            : "background:#2b2138;color:#e8d8f7;border-color:#6f42a8;";
        return `<button class="longUpg" style="margin:3px;${style}" onclick="storyOpenGroup('${storyEscapeHtml(group.name)}')">${storyEscapeHtml(group.name)}</button>`;
    }).join("");
}

function storyRenderEpisodeList(group) {
    const visibleIndices = group.indices.filter(index => storyIsVisible(index));
    const unlockedCount = visibleIndices.filter(index => storyIsUnlocked(index)).length;
    if (!visibleIndices.length) {
        return `<div style="background:#211a2a;border:1px solid #6f42a8;border-radius:10px;padding:24px;min-height:300px;text-align:center;">
            <h2 style="color:#c792ea;">${storyEscapeHtml(group.name)}</h2>
            <p style="color:#a89bb8;margin-top:24px;">本章暂无可见剧情。</p>
        </div>`;
    }
    const episodeButtons = visibleIndices.map(index => {
        const chapter = layers.story.chapters[index];
        const unlocked = storyIsUnlocked(index);
        const style = unlocked
            ? "background:#2b2138;color:#e8d8f7;border-color:#6f42a8;"
            : "background:#1d1d22;color:#777;border-color:#3c3c44;";
        return `<button class="longUpg" style="display:block;width:100%;margin:10px 0;text-align:left;${style}" ${unlocked ? `onclick="storyGoToChapter(${index})"` : "disabled"} title="${storyEscapeHtml(unlocked ? chapter.subtitle : chapter.requirement)}">
            <span style="display:block;font-size:18px;">${storyEscapeHtml(chapter.title)}</span>
            ${storyRenderTags(chapter)}
            <span style="display:block;margin-top:5px;color:${unlocked ? "#bfaed0" : "#777"};font-size:14px;">${storyEscapeHtml(unlocked ? chapter.subtitle : `解锁条件：${chapter.requirement}`)}</span>
        </button>`;
    }).join("");

    return `<div style="background:#211a2a;border:1px solid #6f42a8;border-radius:10px;padding:24px;min-height:300px;">
        <h2 style="color:#c792ea;text-align:center;">${storyEscapeHtml(group.name)}</h2>
        <p style="text-align:center;color:#a89bb8;margin-bottom:22px;">已解锁 ${unlockedCount} / ${visibleIndices.length} 段可见剧情 · 选择一段开始阅读</p>
        ${episodeButtons}
    </div>`;
}

function storyRenderStory(entry) {
    const selectedChoiceId = player.story.choices[entry.index];
    const selectedChoice = entry.chapter.choices.find(choice => choice.id === selectedChoiceId);
    const choiceHtml = entry.chapter.choices.length
        ? `<div style="margin-top:20px;padding-top:14px;border-top:1px solid #6f42a8;">
                <h3>作出选择</h3>
                ${entry.chapter.choices.map(choice => {
                    const selected = selectedChoiceId === choice.id;
                    return `<button class="longUpg" style="display:block;width:100%;margin:8px 0;background:${selected ? "#6f42a8" : "#2b2138"};color:#e8d8f7;border-color:#6f42a8;" onclick="storyChooseStory(${entry.index}, '${storyEscapeHtml(choice.id)}')">${selected ? "✓ " : ""}${storyEscapeHtml(choice.text)}</button>`;
                }).join("")}
                <div style="margin-top:12px;color:#c792ea;min-height:24px;">${selectedChoice ? storyEscapeHtml(selectedChoice.result) : "尚未选择"}</div>
            </div>`
        : "";

    const nextUnlocked = layers.story.chapters.some((_, index) => index > entry.index && storyIsUnlocked(index));
    const isLastChapter = entry.index === layers.story.chapters.length - 1;
    const nextButton = isLastChapter
        ? `<button class="longUpg can" style="margin-top:22px;background:#3b2b50;color:#e8d8f7;" onclick="storyAdvanceStory()">返回章节列表</button>`
        : nextUnlocked
            ? `<button class="longUpg can" style="margin-top:22px;background:#6f42a8;color:#fff;" onclick="storyAdvanceStory()">继续下一段</button>`
            : `<button class="longUpg" style="margin-top:22px;background:#1d1d22;color:#777;" disabled>下一段尚未解锁</button>`;

    return `<div style="background:#211a2a;border:1px solid #6f42a8;border-radius:10px;padding:24px;min-height:260px;">
        <button class="longUpg" style="margin-bottom:18px;background:#3b2b50;color:#e8d8f7;" onclick="storyCloseStory()">← 返回${storyEscapeHtml(entry.chapter.group)}列表</button>
        ${storyRenderTags(entry.chapter)}
        <h2 style="color:#c792ea;">${storyEscapeHtml(entry.chapter.title)}</h2>
        <h3 style="color:#a89bb8;">${storyEscapeHtml(entry.chapter.subtitle)}</h3>
        <div style="white-space:pre-wrap;line-height:1.9;font-size:17px;">${storyEscapeHtml(entry.chapter.text)}</div>
        ${choiceHtml}
        <div style="text-align:center;">${nextButton}</div>
    </div>`;
}

function storyRenderPage() {
    if (!player.story) return "";
    const currentEntry = storyGetChapter(player.story.currentChapter);
    if (!currentEntry) return "<h2>尚未配置章节</h2>";

    const groups = storyGetGroups();
    const activeGroup = groups.find(group => group.name === player.story.currentGroup) || groups[0];
    const readingEntry = storyGetChapter(player.story.readingChapter);
    const showStory = player.story.readingChapter !== null && player.story.readingChapter !== undefined
        && readingEntry && readingEntry.chapter.group === activeGroup.name && storyIsUnlocked(readingEntry.index);
    const seenCount = player.story.seen.filter(Boolean).length;
    const visibleCount = layers.story.chapters.filter((_, index) => storyIsVisible(index)).length;

    return `<div style="max-width:900px;margin:0 auto;padding:24px;color:#e8d8f7;text-align:left;">
        <h1 style="color:#c792ea;text-align:center;">剧情档案</h1>
        <p style="text-align:center;color:#a89bb8;">已解锁 ${seenCount} / ${visibleCount} 段可见剧情</p>
        <div style="text-align:center;margin:18px 0;padding:8px;border:1px solid #3c2c50;border-radius:8px;">${storyRenderGroupTabs(activeGroup.name)}</div>
        ${showStory ? storyRenderStory(readingEntry) : storyRenderEpisodeList(activeGroup)}
    </div>`;
}
